import { decimalTransformer } from './column-types';
import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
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

  @Column({ type: 'decimal', precision: 10, scale: 2, transformer: decimalTransformer })
  stake: number; // Tickets wagered

  // Relations bound to the composite key columns above
  @ManyToOne(() => User, (u) => u.participations)
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => Pot, (p) => p.participations)
  @JoinColumn({ name: 'potId' })
  pot: Pot;

  @CreateDateColumn()
  createdAt: Date;
}
