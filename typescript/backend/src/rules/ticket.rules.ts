import { User } from '../entities/user.entity';
import { VIDEO_CYCLE_LENGTH } from '../config/economy';

/**
 * Ticket Stacking Rules
 *
 * Watching video ads pays out in a repeating doubling cycle:
 *   Video 1: 1 ticket, 2: 2, 3: 4, 4: 8, 5: 1 again, 6: 2, …
 *
 * The cycle runs permanently — there is no daily cap. Four steps mint 15
 * tickets against 24 tickets' worth of ad revenue, so every cycle covers
 * itself no matter how often it repeats. See config/economy.ts for the
 * arithmetic; the cycle length must not be raised without redoing it.
 */
export class TicketRules {
  static awardVideoTickets(user: User): number {
    const today = new Date().toDateString();
    const lastWatchDate = user.lastVideoWatchDate
      ? new Date(user.lastVideoWatchDate).toDateString()
      : null;

    // videoStreakCount counts the videos watched today, so it restarts at
    // midnight and every user begins the day on the cheapest cycle step.
    if (lastWatchDate !== today) {
      user.videoStreakCount = 0;
    }

    user.videoStreakCount += 1;

    // Position within the current cycle: 1 → 2 → 3 → 4 → 1 → …
    const cyclePosition = ((user.videoStreakCount - 1) % VIDEO_CYCLE_LENGTH) + 1;
    const ticketsToAward = Math.pow(2, cyclePosition - 1);

    user.lastVideoWatchDate = new Date();
    TicketRules.addToDailyTotal(user, ticketsToAward);

    return ticketsToAward;
  }

  /**
   * Running total of everything earned today, across all sources. Drives the
   * "Earned Today" tile. Tracked on its own date because the video and login
   * paths each carry their own timestamp and would otherwise clear the
   * other's contribution.
   */
  private static addToDailyTotal(user: User, tickets: number): void {
    const today = new Date().toDateString();
    const trackedDay = user.ticketsEarnedDate
      ? new Date(user.ticketsEarnedDate).toDateString()
      : null;

    if (trackedDay !== today) {
      user.ticketsEarnedToday = 0;
    }

    user.ticketsEarnedToday += tickets;
    user.ticketsEarnedDate = new Date();
  }

  static awardLoginBonus(user: User): number {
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
    } else {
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
    TicketRules.addToDailyTotal(user, ticketsToAward);

    return ticketsToAward;
  }
}
