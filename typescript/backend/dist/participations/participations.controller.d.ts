import { Repository } from 'typeorm';
import { Participation } from '../entities/participation.entity';
import { User } from '../entities/user.entity';
import { Pot } from '../entities/pot.entity';
import { AuditService } from '../audit/audit.service';
declare class PlaceStakeDto {
    potId: number;
    stake: number;
}
export declare class ParticipationsController {
    private participationsRepository;
    private usersRepository;
    private potsRepository;
    private auditService;
    constructor(participationsRepository: Repository<Participation>, usersRepository: Repository<User>, potsRepository: Repository<Pot>, auditService: AuditService);
    placeStake(req: any, body: PlaceStakeDto): Promise<Participation>;
    getMyStakes(req: any): Promise<Participation[]>;
}
export {};
//# sourceMappingURL=participations.controller.d.ts.map