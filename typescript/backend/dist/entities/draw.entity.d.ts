import { User } from './user.entity';
import { Pot } from './pot.entity';
export declare class Draw {
    id: number;
    potId: number;
    userId: number;
    payout: number;
    drawing: Date;
    winner: User;
    pot: Pot;
    createdAt: Date;
}
//# sourceMappingURL=draw.entity.d.ts.map