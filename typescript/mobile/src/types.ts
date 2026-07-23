/**
 * Wire types for the backend API.
 *
 * Mirrors backend/src/entities/*.entity.ts. Two systematic differences:
 *  - ids are numbers (@PrimaryGeneratedColumn), not strings
 *  - Date columns arrive as ISO strings once serialized to JSON
 *
 * Relations are optional: the backend only populates them where the query
 * asks for them (see the `relations:` options in the services). Which
 * endpoints deliver what is noted on each field.
 */

export enum RuntimeFrequency {
  TAG = 'TAG',
  WOCHE = 'WOCHE',
  MONAT = 'MONAT',
  JAHR = 'JAHR',
}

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

/** password, resetCode and resetCodeExpiry are @Exclude()d and never sent. */
export interface User {
  id: number;
  name: string;
  email: string;
  tickets: number;
  active: boolean;

  // Login streak
  consecutiveLoginDays: number;
  lastLoginDate: string | null;

  // Video stacking — videoStreakCount is videos watched today; the position
  // in the doubling cycle is derived from it.
  videoStreakCount: number;
  lastVideoWatchDate: string | null;

  // Tickets earned today across all sources
  ticketsEarnedToday: number;
  ticketsEarnedDate: string | null;

  // Referrals
  referralCode: string | null;
  referredByUserId: number | null;
  referralCompletedAt: string | null;
  totalReferrals: number;

  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export interface Pot {
  id: number;
  name: string;
  prize: number;
  /** Time of the next draw. */
  payout: string;
  runtime: RuntimeFrequency;
  createdAt: string;
  updatedAt: string;
}

export interface Draw {
  id: number;
  potId: number;
  /** Id of the winning user. */
  userId: number;
  /** Prize amount paid out. */
  payout: number;
  /** Time the draw was executed. */
  drawing: string;
  /** Populated by GET /draws. */
  winner?: User;
  /** Populated by GET /draws. */
  pot?: Pot;
  createdAt: string;
}

export interface Participation {
  userId: number;
  potId: number;
  /** Tickets wagered. */
  stake: number;
  /** Populated by GET /participations/me. */
  pot?: Pot;
  user?: User;
  createdAt: string;
}

export interface AuditLog {
  id: number;
  eventType: AuditEventType;
  userId: number | null;
  /** JSON or structured text. */
  details: string;
  /** UI, API or System. */
  source: string;
  user?: User | null;
  timestamp: string;
}

export interface NotificationPreference {
  id: number;
  userId: number;

  lotteryDrawStarting: boolean;
  lotteryWinner: boolean;

  accountWithdrawalApproved: boolean;
  accountWithdrawalCompleted: boolean;
  accountWithdrawalFailed: boolean;

  socialFriendWon: boolean;
  socialPositionChanged: boolean;

  promotions: boolean;
  systemAlerts: boolean;

  createdAt: string;
  updatedAt: string;
}

/**
 * The friends join row. Note that GET /api/friends does NOT return these —
 * it maps them to the befriended User (friends.service.ts getFriends).
 */
export interface Friend {
  id: number;
  userId: number;
  friendId: number;
  user?: User;
  friend?: User;
  createdAt: string;
}
