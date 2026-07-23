import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThanOrEqual, Repository } from 'typeorm';
import { Pot } from '../entities/pot.entity';
import { DrawsService } from './draws.service';

/**
 * Runs every minute and settles pots whose payout time has passed.
 *
 * A pot with no participants still has to be rolled over — otherwise its payout
 * date stays in the past and it would be retried on every single tick.
 */
@Injectable()
export class DrawScheduler {
  private readonly logger = new Logger(DrawScheduler.name);
  private isRunning = false;

  constructor(
    @InjectRepository(Pot)
    private potsRepository: Repository<Pot>,
    private drawsService: DrawsService,
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async settleDuePots(): Promise<void> {
    // A slow run must not overlap with the next tick
    if (this.isRunning) {
      return;
    }
    this.isRunning = true;

    try {
      const duePots = await this.potsRepository.find({
        where: { payout: LessThanOrEqual(new Date()) },
      });

      for (const pot of duePots) {
        await this.settlePot(pot);
      }
    } catch (error) {
      this.logger.error('Draw cycle failed', error instanceof Error ? error.stack : error);
    } finally {
      this.isRunning = false;
    }
  }

  private async settlePot(pot: Pot): Promise<void> {
    try {
      const draw = await this.drawsService.executeDraw(pot.id);

      if (draw) {
        this.logger.log(
          `Pot "${pot.name}" drawn — winner ${draw.userId}, payout €${Number(draw.payout).toFixed(2)}`,
        );
        return;
      }

      // No participants: roll the pot over so it is not retried every minute
      pot.payout = this.drawsService.calculateNextPayout(pot.runtime);
      await this.potsRepository.save(pot);
      this.logger.log(`Pot "${pot.name}" had no participants — rolled over to ${pot.payout.toISOString()}`);
    } catch (error) {
      this.logger.error(
        `Failed to settle pot "${pot.name}" (id ${pot.id})`,
        error instanceof Error ? error.stack : error,
      );
    }
  }
}
