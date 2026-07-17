import {
  Entity,
  Column,
  ManyToOne,
  CreateDateColumn,
  PrimaryColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Pot } from './pot.entity';

@Entity('participations')
export class Participation {
  @PrimaryColumn()
  userId: number;

  @PrimaryColumn()
  potId: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  stake: number; // Tickets wagered

  // Relations
  @ManyToOne(() => User, (u) => u.participations)
  user: User;

  @ManyToOne(() => Pot, (p) => p.participations)
  pot: Pot;

  @CreateDateColumn()
  createdAt: Date;
}
