/**
 * Economic constants for the ticket system.
 *
 * Tickets are the only currency users ever earn — they are never sold.
 * The single revenue source is rewarded video (AdMob).
 *
 * The balance that governs the reward curve:
 *
 *   One ad view earns AD_CPM_EUR / 1000 = €0.006.
 *   One ticket costs TICKET_VALUE_EUR = €0.001 in prize money.
 *   So one ad finances 6 tickets.
 *
 * A doubling cycle over n ads mints 2^n - 1 tickets and finances 6n, so it
 * can repeat indefinitely while 2^n - 1 <= 6n:
 *
 *   n = 3 →  7 minted vs 18 financed → 39 % payout ratio
 *   n = 4 → 15 minted vs 24 financed → 62 % payout ratio   ← chosen
 *   n = 5 → 31 minted vs 30 financed → 103 %, no longer covered
 *   n = 6 → 63 minted vs 36 financed → 175 %
 *
 * Four steps is therefore the longest cycle that stays solvent when it runs
 * permanently, which is why there is no daily cap: every cycle pays for
 * itself. Changing VIDEO_CYCLE_LENGTH without redoing this arithmetic will
 * break that property.
 */

/** Prize money one ticket represents, in euros. */
export const TICKET_VALUE_EUR = parseFloat(process.env.TICKET_VALUE_EUR || '0.001');

/** Ad revenue per 1000 impressions, in euros. */
export const AD_CPM_EUR = parseFloat(process.env.AD_CPM || '6');

/** Ad revenue for a single view, in euros. */
export const AD_REVENUE_PER_VIEW_EUR = AD_CPM_EUR / 1000;

/** Steps in the video reward cycle: 1 → 2 → 4 → 8, then it starts over. */
export const VIDEO_CYCLE_LENGTH = 4;

/** Convert a ticket amount to the prize money it represents. */
export function ticketsToEur(tickets: number): number {
  return tickets * TICKET_VALUE_EUR;
}
