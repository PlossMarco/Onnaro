import { DrawsService } from './draws.service';
export declare class DrawsController {
    private drawsService;
    constructor(drawsService: DrawsService);
    getLatestDraws(limit?: string): Promise<import("../entities/draw.entity").Draw[]>;
}
//# sourceMappingURL=draws.controller.d.ts.map