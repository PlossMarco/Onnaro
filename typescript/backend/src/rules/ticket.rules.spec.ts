import { TicketRules } from './ticket.rules';
import { User } from '../entities/user.entity';
import {
  VIDEO_CYCLE_LENGTH,
  TICKET_VALUE_EUR,
  AD_REVENUE_PER_VIEW_EUR,
} from '../config/economy';

/**
 * The previous version of these rules claimed a five-video daily cap that it
 * never enforced: the sixth video paid 32 tickets — more than any other — and
 * then restarted the cycle, so it could be farmed without bound. Nothing
 * caught it because the arithmetic was never exercised. Hence this spec.
 */

function makeUser(overrides: Partial<User> = {}): User {
  return {
    tickets: 0,
    videoStreakCount: 0,
    lastVideoWatchDate: null,
    ticketsEarnedToday: 0,
    ticketsEarnedDate: null,
    consecutiveLoginDays: 0,
    lastLoginDate: null,
    ...overrides,
  } as User;
}

function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

/** Watch n videos in a row and collect what each one paid. */
function watch(user: User, n: number): number[] {
  return Array.from({ length: n }, () => TicketRules.awardVideoTickets(user));
}

describe('TicketRules.awardVideoTickets', () => {
  it('pays out the doubling cycle 1 → 2 → 4 → 8', () => {
    const user = makeUser();

    expect(watch(user, 4)).toEqual([1, 2, 4, 8]);
  });

  it('restarts the cycle instead of paying a larger fifth step', () => {
    const user = makeUser();

    // The regression: the fifth video used to pay 16 and the sixth 32.
    expect(watch(user, 8)).toEqual([1, 2, 4, 8, 1, 2, 4, 8]);
  });

  it('never caps, so the cycle repeats for as long as videos are watched', () => {
    const user = makeUser();
    const awards = watch(user, 40);

    expect(awards).toHaveLength(40);
    expect(new Set(awards)).toEqual(new Set([1, 2, 4, 8]));
    // 10 full cycles at 15 tickets each
    expect(awards.reduce((a, b) => a + b, 0)).toBe(150);
  });

  it('counts the videos watched today and starts fresh the next day', () => {
    const user = makeUser();
    watch(user, 6);
    expect(user.videoStreakCount).toBe(6);

    user.lastVideoWatchDate = daysAgo(1);
    expect(TicketRules.awardVideoTickets(user)).toBe(1);
    expect(user.videoStreakCount).toBe(1);
  });

  it('adds up everything earned today, across videos and the login bonus', () => {
    const user = makeUser();

    watch(user, 4); // 1 + 2 + 4 + 8
    const bonus = TicketRules.awardLoginBonus(user);

    expect(user.ticketsEarnedToday).toBe(15 + bonus);
  });

  it('clears the daily total on a new day without losing the login bonus', () => {
    const user = makeUser({
      ticketsEarnedToday: 99,
      ticketsEarnedDate: daysAgo(1),
      lastVideoWatchDate: daysAgo(1),
    });

    // The login bonus moves only lastLoginDate, the video only
    // lastVideoWatchDate — the daily total needs its own date or one source
    // wipes the other's contribution.
    const bonus = TicketRules.awardLoginBonus(user);
    const video = TicketRules.awardVideoTickets(user);

    expect(user.ticketsEarnedToday).toBe(bonus + video);
  });
});

describe('video reward economics', () => {
  it('mints no more than one ad view finances, so the cycle can run forever', () => {
    const user = makeUser();
    const minted = watch(user, VIDEO_CYCLE_LENGTH).reduce((a, b) => a + b, 0);

    const liability = minted * TICKET_VALUE_EUR;
    const revenue = VIDEO_CYCLE_LENGTH * AD_REVENUE_PER_VIEW_EUR;

    // Guards config/economy.ts. At the current constants a cycle mints 15
    // tickets against 16 tickets' worth of revenue — 6 % headroom, so this
    // fails on any rise in VIDEO_CYCLE_LENGTH or TICKET_VALUE_EUR.
    expect(liability).toBeLessThanOrEqual(revenue);
  });
});
