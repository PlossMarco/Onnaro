"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketRules = void 0;
/**
 * Ticket Stacking Rules
 * - Video 1: 1 ticket (2^0)
 * - Video 2: 2 tickets (2^1)
 * - Video 3: 4 tickets (2^2)
 * - Video 4: 8 tickets (2^3)
 * - Video 5: 16 tickets (2^4)
 * - Resets daily
 */
class TicketRules {
    static awardVideoTickets(user) {
        const today = new Date().toDateString();
        const lastWatchDate = user.lastVideoWatchDate
            ? new Date(user.lastVideoWatchDate).toDateString()
            : null;
        // Check if it's a new day
        const isDifferentDay = lastWatchDate !== today;
        if (isDifferentDay) {
            // Reset counter to 0 for new day
            user.videoStreakCount = 0;
        }
        // Increment streak (1-5)
        user.videoStreakCount += 1;
        // Calculate exponential reward: 2^(count-1)
        // 1→1, 2→2, 3→4, 4→8, 5→16
        const ticketsToAward = Math.pow(2, user.videoStreakCount - 1);
        // Cap at 5 videos per day
        if (user.videoStreakCount > 5) {
            user.videoStreakCount = 0; // Reset for next day
        }
        // Update last watch date
        user.lastVideoWatchDate = new Date();
        return ticketsToAward;
    }
    static awardLoginBonus(user) {
        const today = new Date().toDateString();
        const lastLoginDate = user.lastLoginDate
            ? new Date(user.lastLoginDate).toDateString()
            : null;
        // Already logged in today
        if (lastLoginDate === today) {
            return 0;
        }
        // Check if streak continues (yesterday was last login)
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayString = yesterday.toDateString();
        const streakContinues = lastLoginDate === yesterdayString;
        if (streakContinues) {
            user.consecutiveLoginDays += 1;
        }
        else {
            // Streak broken, start over
            user.consecutiveLoginDays = 1;
        }
        // After 7 consecutive logins: 2 bonus tickets + reset
        let ticketsToAward = 1;
        if (user.consecutiveLoginDays === 7) {
            ticketsToAward = 2;
            user.consecutiveLoginDays = 1; // Reset streak
        }
        // Update last login date
        user.lastLoginDate = new Date();
        return ticketsToAward;
    }
}
exports.TicketRules = TicketRules;
//# sourceMappingURL=ticket.rules.js.map