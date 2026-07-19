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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Draw = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user.entity");
const pot_entity_1 = require("./pot.entity");
let Draw = class Draw {
};
exports.Draw = Draw;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Draw.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], Draw.prototype, "potId", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], Draw.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2 }),
    __metadata("design:type", Number)
], Draw.prototype, "payout", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp' }),
    __metadata("design:type", Date)
], Draw.prototype, "drawing", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, (u) => u.winsAsWinner),
    __metadata("design:type", user_entity_1.User)
], Draw.prototype, "winner", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => pot_entity_1.Pot, (p) => p.draws),
    __metadata("design:type", pot_entity_1.Pot)
], Draw.prototype, "pot", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Draw.prototype, "createdAt", void 0);
exports.Draw = Draw = __decorate([
    (0, typeorm_1.Entity)('draws')
], Draw);
//# sourceMappingURL=draw.entity.js.map