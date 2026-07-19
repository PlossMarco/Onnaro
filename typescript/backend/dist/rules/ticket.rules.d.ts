import { User } from '../entities/user.entity';
/**
 * Ticket Stacking Rules
 * - Video 1: 1 ticket (2^0)
 * - Video 2: 2 tickets (2^1)
 * - Video 3: 4 tickets (2^2)
 * - Video 4: 8 tickets (2^3)
 * - Video 5: 16 tickets (2^4)
 * - Resets daily
 */
export declare class TicketRules {
    static awardVideoTickets(user: User): number;
    static awardLoginBonus(user: User): number;
}
//# sourceMappingURL=ticket.rules.d.ts.map