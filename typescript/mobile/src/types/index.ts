export interface User {
  id: number;
  name: string;
  email: string;
  tickets: number;
  active: boolean;
  consecutiveLoginDays: number;
  lastLoginDate?: string;
  videoStreakCount: number;
  lastVideoWatchDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Pot {
  id: number;
  name: string;
  prize: number;
  payout: string;
  runtime: 'TAG' | 'WOCHE' | 'MONAT' | 'JAHR';
  createdAt: string;
  updatedAt: string;
}

export interface Draw {
  id: number;
  potId: number;
  userId: number;
  payout: number;
  drawing: string;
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
  eventType: string;
  userId?: number;
  details: string;
  source: string;
  timestamp: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}
