import { Repository } from 'typeorm';
import { Pot } from '../entities/pot.entity';
export declare class PotsController {
    private potsRepository;
    constructor(potsRepository: Repository<Pot>);
    getAllPots(): Promise<Pot[]>;
    getPot(id: number): Promise<Pot>;
}
//# sourceMappingURL=pots.controller.d.ts.map