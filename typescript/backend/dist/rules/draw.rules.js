"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DrawRules = void 0;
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
class DrawRules {
    static executeDraw(participations) {
        if (!participations || participations.length === 0) {
            return null; // No participants
        }
        if (participations.length === 1) {
            return participations[0]; // Only one participant, they win
        }
        // Calculate total stakes
        const totalStakes = participations.reduce((sum, p) => sum + Number(p.stake), 0);
        // Generate random number between 0 and totalStakes
        const draw = Math.random() * totalStakes;
        // Find winner by cumulative stakes
        let cumulative = 0;
        for (const participation of participations) {
            cumulative += Number(participation.stake);
            if (draw < cumulative) {
                return participation; // Winner found
            }
        }
        // Fallback (should rarely reach here)
        return participations[participations.length - 1];
    }
}
exports.DrawRules = DrawRules;
//# sourceMappingURL=draw.rules.js.map