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
import { AuditLog } from './audit-log.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 50 })
  name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string; // BCrypt hash

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  tickets: number;

  @Column({ default: true })
  active: boolean;

  // Login Streak & Gamification
  @Column({ default: 0 })
  consecutiveLoginDays: number;

  @Column({ type: 'timestamp', nullable: true })
  lastLoginDate: Date | null;

  // Video Stacking
  @Column({ default: 0 })
  videoStreakCount: number;

  @Column({ type: 'timestamp', nullable: true })
  lastVideoWatchDate: Date | null;

  // Password Reset
  @Column({ nullable: true })
  resetCode: string | null; // BCrypt hash

  @Column({ type: 'timestamp', nullable: true })
  resetCodeExpiry: Date | null;

  // Relations
  @OneToMany(() => Participation, (p) => p.user)
  participations: Participation[];

  @OneToMany(() => Draw, (d) => d.winner)
  winsAsWinner: Draw[];

  @OneToMany(() => AuditLog, (a) => a.user)
  auditLogs: AuditLog[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
