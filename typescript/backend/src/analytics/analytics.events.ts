export enum AnalyticsEvent {
  // Auth Events
  USER_REGISTERED = 'USER_REGISTERED',
  USER_LOGIN = 'USER_LOGIN',
  USER_LOGOUT = 'USER_LOGOUT',
  PASSWORD_RESET_REQUESTED = 'PASSWORD_RESET_REQUESTED',
  PASSWORD_CHANGED = 'PASSWORD_CHANGED',

  // Lottery Events
  STAKE_PLACED = 'STAKE_PLACED',
  STAKE_UPDATED = 'STAKE_UPDATED',
  DRAW_EXECUTED = 'DRAW_EXECUTED',
  DRAW_WON = 'DRAW_WON',

  // Social Events
  FRIEND_ADDED = 'FRIEND_ADDED',
  FRIEND_REMOVED = 'FRIEND_REMOVED',
  REFERRAL_COMPLETED = 'REFERRAL_COMPLETED',
  REFERRAL_REWARDED = 'REFERRAL_REWARDED',

  // Payment Events
  PAYMENT_METHOD_CONNECTED = 'PAYMENT_METHOD_CONNECTED',
  PAYMENT_METHOD_DISCONNECTED = 'PAYMENT_METHOD_DISCONNECTED',
  WITHDRAWAL_REQUESTED = 'WITHDRAWAL_REQUESTED',
  WITHDRAWAL_APPROVED = 'WITHDRAWAL_APPROVED',
  WITHDRAWAL_COMPLETED = 'WITHDRAWAL_COMPLETED',
  WITHDRAWAL_FAILED = 'WITHDRAWAL_FAILED',

  // Ticket Events
  TICKET_EARNED_LOGIN_BONUS = 'TICKET_EARNED_LOGIN_BONUS',
  TICKET_EARNED_STREAK = 'TICKET_EARNED_STREAK',
  TICKET_EARNED_VIDEO = 'TICKET_EARNED_VIDEO',
  TICKET_EARNED_REFERRAL = 'TICKET_EARNED_REFERRAL',

  // Notification Events
  NOTIFICATION_SENT = 'NOTIFICATION_SENT',
  NOTIFICATION_CLICKED = 'NOTIFICATION_CLICKED',
  PREFERENCE_CHANGED = 'PREFERENCE_CHANGED',

  // Video Events
  VIDEO_STARTED = 'VIDEO_STARTED',
  VIDEO_COMPLETED = 'VIDEO_COMPLETED',
  VIDEO_SKIPPED = 'VIDEO_SKIPPED',

  // User Events
  PROFILE_UPDATED = 'PROFILE_UPDATED',
  SESSION_STARTED = 'SESSION_STARTED',
  SESSION_ENDED = 'SESSION_ENDED',
}

export interface AnalyticsEventPayload {
  eventType: AnalyticsEvent;
  userId?: number;
  userName?: string;
  metadata?: Record<string, any>;
  timestamp?: Date;
  sessionId?: string;
  clientIp?: string;
  userAgent?: string;
}

export interface AnalyticsAggregation {
  event: AnalyticsEvent;
  count: number;
  uniqueUsers: number;
  lastOccurred: Date;
  avgDuration?: number;
  metadata?: Record<string, any>;
}

export interface UserAnalytics {
  userId: number;
  totalSessions: number;
  firstSeen: Date;
  lastSeen: Date;
  totalStakes: number;
  totalWinnings: number;
  averageStakeSize: number;
  referralCount: number;
  eventCounts: Record<AnalyticsEvent, number>;
}
