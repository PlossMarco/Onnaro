import { Participation } from './participation.entity';
import { Draw } from './draw.entity';
export declare enum RuntimeFrequency {
    TAG = "TAG",// Daily
    WOCHE = "WOCHE",// Weekly
    MONAT = "MONAT",// Monthly
    JAHR = "JAHR"
}
export declare class Pot {
    id: number;
    name: string;
    prize: number;
    payout: Date;
    runtime: RuntimeFrequency;
    participations: Participation[];
    draws: Draw[];
    createdAt: Date;
    updatedAt: Date;
}
//# sourceMappingURL=pot.entity.d.ts.map