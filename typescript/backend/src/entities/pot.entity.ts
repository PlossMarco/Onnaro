import { TIMESTAMP, ENUM, decimalTransformer } from './column-types';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Participation } from './participation.entity';
import { Draw } from './draw.entity';

export enum RuntimeFrequency {
  TAG = 'TAG',       // Daily
  WOCHE = 'WOCHE',   // Weekly
  MONAT = 'MONAT',   // Monthly
  JAHR = 'JAHR',     // Yearly
}

@Entity('pots')
export class Pot {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50 })
  name: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, transformer: decimalTransformer })
  prize: number;

  @Column({ type: TIMESTAMP })
  payout: Date; // When draw happens

  @Column({ type: ENUM, enum: RuntimeFrequency })
  runtime: RuntimeFrequency;

  // Relations
  @OneToMany(() => Participation, (p) => p.pot)
  participations: Participation[];

  @OneToMany(() => Draw, (d) => d.pot)
  draws: Draw[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
