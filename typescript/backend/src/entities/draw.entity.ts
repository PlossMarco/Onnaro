import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Pot } from './pot.entity';

@Entity('draws')
export class Draw {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  potId: number;

  @Column()
  userId: number; // Winner

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  payout: number; // Prize amount

  @Column({ type: 'timestamp' })
  drawing: Date; // When draw happened

  // Relations
  @ManyToOne(() => User, (u) => u.winsAsWinner)
  winner: User;

  @ManyToOne(() => Pot, (p) => p.draws)
  pot: Pot;

  @CreateDateColumn()
  createdAt: Date;
}
