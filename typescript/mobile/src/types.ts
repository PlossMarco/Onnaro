export interface User {
  id: string;
  email: string;
  name: string;
  tickets: number;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Pot {
  id: string;
  name: string;
  drawTime: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
}

export interface Draw {
  id: string;
  potId: string;
  winnerId: string;
  amount: number;
  date: string;
}

export interface Participation {
  userId: string;
  potId: string;
  tickets: number;
}

export interface AuditLog {
  id: string;
  userId: string;
  eventType: string;
  details: Record<string, any>;
  createdAt: string;
}
