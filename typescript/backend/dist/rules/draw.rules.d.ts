import { Participation } from '../entities/participation.entity';
/**
 * Weighted Random Draw Algorithm
 * Higher stakes = higher win probability
 *
 * Example:
 * - User A stakes 5 tickets (50%)
 * - User B stakes 3 tickets (30%)
 * - User C stakes 2 tickets (20%)
 *
 * Result: A has 50% chance to win, B has 30%, C has 20%
 */
export declare class DrawRules {
    static executeDraw(participations: Participation[]): Participation | null;
}
//# sourceMappingURL=draw.rules.d.ts.map