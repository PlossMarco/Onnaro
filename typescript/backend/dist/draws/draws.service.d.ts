import { Repository } from 'typeorm';
import { Draw } from '../entities/draw.entity';
import { Pot } from '../entities/pot.entity';
import { Participation } from '../entities/participation.entity';
import { AuditService } from '../audit/audit.service';
export declare class DrawsService {
    private drawsRepository;
    private potsRepository;
    private participationsRepository;
    private auditService;
    constructor(drawsRepository: Repository<Draw>, potsRepository: Repository<Pot>, participationsRepository: Repository<Participation>, auditService: AuditService);
    /**
     * Execute draw for a pot:
     * 1. Load all participations for this pot
     * 2. Use weighted algorithm to select winner
     * 3. Create draw entry
     * 4. DELETE all participations (reset for next round)
     * 5. Reset pot prize & update payout time
     */
    executeDraw(potId: number): Promise<Draw | null>;
    /**
     * Get last N draws
     */
    getLastDraws(limit?: number): Promise<Draw[]>;
    /**
     * Calculate next payout time based on frequency
     */
    private calculateNextPayout;
}
//# sourceMappingURL=draws.service.d.ts.map