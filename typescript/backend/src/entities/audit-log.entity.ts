import { ENUM } from './column-types';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';
import { User } from './user.entity';

export enum AuditEventType {
  LOGIN = 'LOGIN',
  REGISTER = 'REGISTER',
  STAKE = 'STAKE',
  DRAW = 'DRAW',
  PASSWORD_CHANGE = 'PASSWORD_CHANGE',
  PASSWORD_RESET = 'PASSWORD_RESET',
  LOGIN_BONUS = 'LOGIN_BONUS',
  TICKET_ADD = 'TICKET_ADD',
}

@Entity('audit_logs')
export class AuditLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: ENUM, enum: AuditEventType })
  eventType: AuditEventType;

  @Column({ nullable: true })
  userId: number | null;

  @Column({ type: 'text' })
  details: string; // JSON or structured text

  @Column({ default: 'UI' })
  source: string; // UI, API, System

  // Relations
  @ManyToOne(() => User, (u) => u.auditLogs, { nullable: true })
  user: User | null;

  @CreateDateColumn()
  timestamp: Date;
}
