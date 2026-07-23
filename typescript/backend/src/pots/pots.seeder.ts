import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pot, RuntimeFrequency } from '../entities/pot.entity';

/**
 * Creates the four standard pots on first startup, mirroring the original
 * desktop app. Does nothing once any pot exists.
 */
@Injectable()
export class PotsSeeder implements OnApplicationBootstrap {
  private readonly logger = new Logger(PotsSeeder.name);

  constructor(
    @InjectRepository(Pot)
    private potsRepository: Repository<Pot>,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const existing = await this.potsRepository.count();
    if (existing > 0) {
      return;
    }

    const pots = [
      { name: 'Täglich', runtime: RuntimeFrequency.TAG, payout: this.nextDayNoon() },
      { name: 'Wöchentlich', runtime: RuntimeFrequency.WOCHE, payout: this.nextFridayNoon() },
      { name: 'Monatlich', runtime: RuntimeFrequency.MONAT, payout: this.lastDayOfMonthNoon() },
      { name: 'Jährlich', runtime: RuntimeFrequency.JAHR, payout: this.decemberFirstNoon() },
    ];

    await this.potsRepository.save(pots.map((p) => this.potsRepository.create({ ...p, prize: 0 })));
    this.logger.log(`Created ${pots.length} default pots`);
  }

  private noon(date: Date): Date {
    date.setHours(12, 0, 0, 0);
    return date;
  }

  private nextDayNoon(): Date {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return this.noon(d);
  }

  private nextFridayNoon(): Date {
    const d = new Date();
    const daysUntilFriday = (5 - d.getDay() + 7) % 7 || 7;
    d.setDate(d.getDate() + daysUntilFriday);
    return this.noon(d);
  }

  private lastDayOfMonthNoon(): Date {
    const d = new Date();
    return this.noon(new Date(d.getFullYear(), d.getMonth() + 1, 0));
  }

  private decemberFirstNoon(): Date {
    const now = new Date();
    const year = now.getMonth() >= 11 ? now.getFullYear() + 1 : now.getFullYear();
    return this.noon(new Date(year, 11, 1));
  }
}
