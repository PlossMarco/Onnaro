/**
 * Economic constants for the ticket system.
 *
 * Tickets are the only currency users ever earn — they are never sold.
 * The single revenue source is rewarded video (AdMob). Prize money can
 * therefore never exceed ad revenue, which binds everything below into one
 * equation:
 *
 *   tickets per view × TICKET_VALUE_EUR  =  revenue per view × payout ratio
 *
 * Three of those are chosen, the fourth follows. What is chosen:
 *
 *   VIDEO_CYCLE_LENGTH = 4  → 15 tickets per 4 views = 3.75 per view
 *   login bonus             → 8 tickets per 7 days = 1.14 per day
 *   TICKET_VALUE_EUR        → €0.0015, decided 2026-07-23
 *
 * At the extrapolated German CPM of €8.50 that lands on a 69 % payout
 * ratio: a user watching 8 videos a day earns €0.068 and mints 31.14
 * tickets worth €0.047 in prize money.
 *
 * The cycle also has to finance itself on its own, or repeating it would
 * drain the pot. One view finances AD_REVENUE_PER_VIEW_EUR / TICKET_VALUE_EUR
 * tickets; a cycle over n views mints 2^n - 1 and must stay below that.
 * At the conservative CPM of 6 one view finances 4 tickets:
 *
 *   n = 3 →  7 minted vs 12 financed → 58 %
 *   n = 4 → 15 minted vs 16 financed → 94 %   ← chosen, still covered
 *   n = 5 → 31 minted vs 20 financed → 155 %
 *
 * So four steps remains the longest cycle that survives repetition even on
 * the pessimistic CPM, which is why there is no daily cap. Raising
 * VIDEO_CYCLE_LENGTH or TICKET_VALUE_EUR without redoing this arithmetic
 * breaks that property — ticket.rules.spec.ts guards it.
 *
 * CAUTION on the CPM. The last measured figure for Germany / Android /
 * rewarded is $6.46 (Statista, June 2023) ≈ €5.94. The break-even CPM at
 * €0.0015 per ticket is €5.84, so the margin against that measurement is
 * thin. AD_CPM stays at the conservative 6 for that reason. Replace it with
 * the real number from AdMob as soon as live impressions exist; if it comes
 * in below €5.84, TICKET_VALUE_EUR has to come down with it.
 */

/** Prize money one ticket represents, in euros. */
export const TICKET_VALUE_EUR = parseFloat(process.env.TICKET_VALUE_EUR || '0.0015');

/** Ad revenue per 1000 impressions, in euros. Conservative — see note above. */
export const AD_CPM_EUR = parseFloat(process.env.AD_CPM || '6');

/** Ad revenue for a single view, in euros. */
export const AD_REVENUE_PER_VIEW_EUR = AD_CPM_EUR / 1000;

/** Steps in the video reward cycle: 1 → 2 → 4 → 8, then it starts over. */
export const VIDEO_CYCLE_LENGTH = 4;

/**
 * Smallest payout we will process, in euros.
 *
 * Our own fee is a percentage, the providers' is not: PayPal charges a fixed
 * amount per payout, in the region of €0.25–0.35. Below a few euros every
 * transfer therefore costs more than it collects. At €5 the 2.5 % PayPal fee
 * is €0.125 — still under their fixed fee, so even this is subsidised, but it
 * keeps the loss bounded and the manual approvals manageable.
 *
 * The cost to the user is patience: €5 is about 3,300 tickets, roughly four
 * months at eight videos a day. That is a deliberate trade, not an oversight.
 */
export const MIN_WITHDRAWAL_EUR = parseFloat(process.env.MIN_WITHDRAWAL_EUR || '5');

/**
 * Most we will pay out to one user within 24 hours, in euros.
 *
 * Unlike the minimum this is not about fees — our percentage cut scales on its
 * own. It bounds the damage: a stolen account, or a bug in the ticket economy
 * that credits far too much, can drain at most this much before a human sees
 * it. Everything above it is not refused, only slowed down to the next day.
 *
 * The limit is a rolling 24-hour sum rather than a per-payout ceiling, because
 * a per-payout ceiling is defeated by asking ten times in a row.
 *
 * €100 is far above what play can produce — €5 already takes about four months
 * of eight videos a day — so only pot winnings ever come close. A yearly-pot
 * winner is paid over several days, which is a deliberate trade for having the
 * cap at all.
 */
export const MAX_WITHDRAWAL_PER_DAY_EUR = parseFloat(
  process.env.MAX_WITHDRAWAL_PER_DAY_EUR || '100',
);

/**
 * How long a payout destination must have existed before money is sent to it
 * automatically, in hours.
 *
 * Registering a destination proves nothing about who owns it. PayPal is
 * checked with a regular expression on the e-mail address, Stripe with a token
 * lookup; neither ties the destination to the account holder. Yet a method is
 * stored as verified and active the moment it is added, and a verified method
 * is approved and paid out without a human ever seeing it. Whoever gets into
 * an account can therefore redirect the payout to themselves and cash out in
 * the same session.
 *
 * The delay closes that. It is measured from when the destination was added,
 * so it costs a genuine user nothing: whoever set up PayPal when they joined
 * is never affected. Only a destination added moments ago falls back to the
 * manual approval path, where the withdrawal waits as PENDING until a person
 * decides. That is a stop, not a slower road — nothing is sent on a timer.
 *
 * This is the lock. MAX_WITHDRAWAL_PER_DAY_EUR is the net underneath it, for
 * the case where the destination is old but the account was taken over today.
 */
export const PAYOUT_METHOD_TRUST_DELAY_HOURS = parseFloat(
  process.env.PAYOUT_METHOD_TRUST_DELAY_HOURS || '24',
);

/** Convert a ticket amount to the prize money it represents. */
export function ticketsToEur(tickets: number): number {
  return tickets * TICKET_VALUE_EUR;
}
