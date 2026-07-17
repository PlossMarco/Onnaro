/**
 * Domain Types
 */
export interface User {
  id: number;
  name: string;
  email: string;
  tickets: number;
  active: boolean;
  consecutiveLoginDays: number;
  lastLoginDate: string | null;
  videoStreakCount: number;
  lastVideoWatchDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Pot {
  id: number;
  name: string;
  prize: number;
  payout: string; // ISO datetime
  runtime: 'TAG' | 'WOCHE' | 'MONAT' | 'JAHR';
  createdAt: string;
  updatedAt: string;
}

export interface Draw {
  id: number;
  potId: number;
  userId: number;
  payout: number;
  drawing: string; // ISO datetime
  winner?: User;
  pot?: Pot;
  createdAt: string;
}

export interface Participation {
  userId: number;
  potId: number;
  stake: number;
  user?: User;
  pot?: Pot;
  createdAt: string;
}

export interface AuditLog {
  id: number;
  eventType:
    | 'LOGIN'
    | 'REGISTER'
    | 'STAKE'
    | 'DRAW'
    | 'PASSWORD_CHANGE'
    | 'PASSWORD_RESET'
    | 'LOGIN_BONUS'
    | 'TICKET_ADD';
  userId: number | null;
  details: string;
  source: string;
  timestamp: string;
}

/**
 * API Response Types
 */
export interface AuthResponse {
  user: User;
  accessToken: string;
}

export interface ApiError {
  statusCode: number;
  message: string;
  error?: string;
}

/**
 * Component Props
 */
export interface PotCardProps {
  pot: Pot;
  onClick: () => void;
}

export interface CountdownProps {
  targetDate: string; // ISO datetime
}

export interface AuditTableProps {
  logs: AuditLog[];
  loading?: boolean;
}
