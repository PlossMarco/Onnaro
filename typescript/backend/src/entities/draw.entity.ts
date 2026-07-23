import { TIMESTAMP, decimalTransformer } from './column-types';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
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

  @Column({ type: 'decimal', precision: 10, scale: 2, transformer: decimalTransformer })
  payout: number; // Prize amount

  @Column({ type: TIMESTAMP })
  drawing: Date; // When draw happened

  // Relations — JoinColumn binds them to the existing id columns above,
  // otherwise TypeORM adds a second, never-populated "winnerId" column.
  @ManyToOne(() => User, (u) => u.winsAsWinner)
  @JoinColumn({ name: 'userId' })
  winner: User;

  @ManyToOne(() => Pot, (p) => p.draws)
  @JoinColumn({ name: 'potId' })
  pot: Pot;

  @CreateDateColumn()
  createdAt: Date;
}
