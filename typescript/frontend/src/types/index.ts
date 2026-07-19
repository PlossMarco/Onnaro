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

export interface Friend {
  id: number;
  userId: number;
  friendId: number;
  friend?: User;
  createdAt: string;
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

export interface Wallet {
  userId: number;
  balance: number;
  pending: number;
  withdrawn: number;
}

export interface PaymentMethod {
  id: number;
  userId: number;
  type: 'PAYPAL' | 'STRIPE';
  displayName: string;
  isDefault: boolean;
  feePercentage: number;
  status: 'ACTIVE' | 'INACTIVE' | 'VERIFICATION_PENDING';
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Withdrawal {
  id: number;
  userId: number;
  paymentMethodId: number;
  amount: number;
  feeAmount: number;
  netAmount: number;
  status: 'PENDING' | 'APPROVED' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  paymentType: 'PAYPAL' | 'STRIPE';
  requestedAt: string;
  approvedAt: string | null;
  processedAt: string | null;
  completedAt: string | null;
  paymentMethod?: PaymentMethod;
  user?: User;
}

export interface Transaction {
  id: number;
  userId: number;
  type: 'DRAW_WIN' | 'WITHDRAWAL' | 'WITHDRAWAL_FEE' | 'LOGIN_BONUS';
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  createdAt: string;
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
