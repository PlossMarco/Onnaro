export enum CacheStrategy {
  // Static data (pots, draws, audit logs) - longer TTL
  STATIC = 3600, // 1 hour

  // User data (profile, stats) - shorter TTL
  USER = 300, // 5 minutes

  // Real-time data (balance, wallet) - minimal TTL
  REALTIME = 60, // 1 minute

  // Social data (friends, leaderboard) - medium TTL
  SOCIAL = 600, // 10 minutes

  // Auth/Session - short TTL
  AUTH = 120, // 2 minutes
}

export const CacheKeys = {
  // Pots
  pot: (id: number) => `pot:${id}`,
  allPots: () => 'pots:all',

  // Users
  user: (id: number) => `user:${id}`,
  userProfile: (id: number) => `user:profile:${id}`,
  userWallet: (id: number) => `user:wallet:${id}`,

  // Draws
  draws: (limit: number) => `draws:latest:${limit}`,
  drawsByPot: (potId: number, limit: number) => `draws:pot:${potId}:${limit}`,

  // Friends & Social
  friendsList: (userId: number) => `friends:${userId}`,
  leaderboard: () => 'leaderboard:top',
  userStats: (userId: number) => `stats:${userId}`,

  // Audit
  auditLogs: (eventType?: string, limit?: number) =>
    `audit:${eventType || 'all'}:${limit || 100}`,

  // Payment
  paymentMethods: (userId: number) => `payments:methods:${userId}`,
  withdrawalHistory: (userId: number) => `payments:withdrawals:${userId}`,

  // Analytics
  analytics: (event: string) => `analytics:${event}`,
  userEvents: (userId: number) => `analytics:user:${userId}`,
};

export const InvalidationPatterns = {
  // When a user is modified
  userModified: (userId: number) => `user:${userId}|user:profile:${userId}|user:wallet:${userId}`,

  // When a new draw occurs
  drawOccurred: () => `draws:*`,

  // When friend relationship changes
  friendshipChanged: (userId: number) => `friends:${userId}|leaderboard:top|stats:${userId}`,

  // When participation/stake changes
  participationChanged: (userId: number) =>
    `user:wallet:${userId}|stats:${userId}|draws:*`,
};
