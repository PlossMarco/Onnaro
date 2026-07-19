"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DrawsController = void 0;
const common_1 = require("@nestjs/common");
const draws_service_1 = require("./draws.service");
const jwt_guard_1 = require("../auth/jwt.guard");
let DrawsController = class DrawsController {
    constructor(drawsService) {
        this.drawsService = drawsService;
    }
    async getLatestDraws(limit = '5') {
        return this.drawsService.getLastDraws(parseInt(limit) || 5);
    }
};
exports.DrawsController = DrawsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], DrawsController.prototype, "getLatestDraws", null);
exports.DrawsController = DrawsController = __decorate([
    (0, common_1.Controller)('api/draws'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtGuard),
    __metadata("design:paramtypes", [draws_service_1.DrawsService])
], DrawsController);
//# sourceMappingURL=draws.controller.js.map