/**
 * Must stay in sync with backend/src/config/economy.ts.
 *
 * Pot prizes travel over the wire as ticket counts, not euros — the backend
 * accumulates them exactly and converts once at draw time. The app therefore
 * applies the same rate for display.
 */
export const TICKET_VALUE_EUR = parseFloat(
  process.env.EXPO_PUBLIC_TICKET_VALUE_EUR || '0.0015',
);

/** Format a ticket amount as the prize money it represents. */
export function formatTicketsAsEur(tickets: number): string {
  return `€${(tickets * TICKET_VALUE_EUR).toFixed(2)}`;
}
