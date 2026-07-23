import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Draw } from '../entities/draw.entity';
import { Pot } from '../entities/pot.entity';
import { Participation } from '../entities/participation.entity';
import { DrawRules } from '../rules/draw.rules';
import { AuditService } from '../audit/audit.service';
import { ticketsToEur } from '../config/economy';

@Injectable()
export class DrawsService {
  constructor(
    @InjectRepository(Draw)
    private drawsRepository: Repository<Draw>,
    @InjectRepository(Pot)
    private potsRepository: Repository<Pot>,
    @InjectRepository(Participation)
    private participationsRepository: Repository<Participation>,
    private auditService: AuditService,
  ) {}

  /**
   * Execute draw for a pot:
   * 1. Load all participations for this pot
   * 2. Use weighted algorithm to select winner
   * 3. Create draw entry
   * 4. DELETE all participations (reset for next round)
   * 5. Reset pot prize & update payout time
   */
  async executeDraw(potId: number): Promise<Draw | null> {
    // Load pot
    const pot = await this.potsRepository.findOne({ where: { id: potId } });
    if (!pot) {
      return null;
    }

    // Load all participations for this pot
    const participations = await this.participationsRepository.find({
      where: { potId },
      relations: ['user'],
    });

    if (participations.length === 0) {
      return null; // No participants
    }

    // Execute weighted draw
    const winner = DrawRules.executeDraw(participations);
    if (!winner) {
      return null;
    }

    // pot.prize accumulates staked tickets, not euros — converting once here
    // keeps the running total exact instead of rounding every single stake.
    // Snapshot before the pot is reset below; the audit entry needs the amount.
    const payoutTickets = pot.prize;
    const payoutAmount = ticketsToEur(payoutTickets);

    const draw = this.drawsRepository.create({
      potId,
      userId: winner.userId,
      payout: payoutAmount,
      drawing: new Date(),
    });

    // Save draw
    const savedDraw = await this.drawsRepository.save(draw);

    // DELETE all participations (cleanup for next round)
    await this.participationsRepository.delete({ potId });

    // Reset pot prize for next round
    pot.prize = 0;

    // Calculate next payout time based on frequency
    const nextPayout = this.calculateNextPayout(pot.runtime);
    pot.payout = nextPayout;

    await this.potsRepository.save(pot);

    // Log draw
    await this.auditService.logEvent(
      'DRAW',
      winner.userId,
      `winner_id: ${winner.userId}, pot_id: ${potId}, payout: ${payoutAmount} EUR (${payoutTickets} tickets)`,
    );

    return savedDraw;
  }

  /**
   * Get last N draws
   */
  async getLastDraws(limit: number = 5): Promise<Draw[]> {
    return this.drawsRepository.find({
      relations: ['winner', 'pot'],
      order: { drawing: 'DESC' },
      take: limit,
    });
  }

  /**
   * Calculate next payout time based on frequency.
   * Public because the scheduler also needs it to roll over pots that had no participants.
   */
  calculateNextPayout(frequency: string): Date {
    const now = new Date();

    switch (frequency) {
      case 'TAG': // Daily at noon tomorrow
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(12, 0, 0, 0);
        return tomorrow;

      case 'WOCHE': // Friday at noon
        const daysUntilFriday = (5 - now.getDay() + 7) % 7 || 7;
        const friday = new Date(now);
        friday.setDate(friday.getDate() + daysUntilFriday);
        friday.setHours(12, 0, 0, 0);
        return friday;

      case 'MONAT': // Last day of month at noon
        const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        lastDay.setHours(12, 0, 0, 0);
        if (lastDay < now) {
          // If last day already passed, get last day of next month
          lastDay.setMonth(lastDay.getMonth() + 1);
        }
        return lastDay;

      case 'JAHR': // December 1st at noon
        const december = new Date(now.getFullYear(), 11, 1);
        december.setHours(12, 0, 0, 0);
        if (december < now) {
          // If Dec 1 already passed, get Dec 1 next year
          december.setFullYear(december.getFullYear() + 1);
        }
        return december;

      default:
        return now;
    }
  }
}
