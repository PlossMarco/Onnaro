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
exports.Pot = exports.RuntimeFrequency = void 0;
const typeorm_1 = require("typeorm");
const participation_entity_1 = require("./participation.entity");
const draw_entity_1 = require("./draw.entity");
var RuntimeFrequency;
(function (RuntimeFrequency) {
    RuntimeFrequency["TAG"] = "TAG";
    RuntimeFrequency["WOCHE"] = "WOCHE";
    RuntimeFrequency["MONAT"] = "MONAT";
    RuntimeFrequency["JAHR"] = "JAHR";
})(RuntimeFrequency || (exports.RuntimeFrequency = RuntimeFrequency = {}));
let Pot = class Pot {
};
exports.Pot = Pot;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Pot.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 50 }),
    __metadata("design:type", String)
], Pot.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], Pot.prototype, "prize", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp' }),
    __metadata("design:type", Date)
], Pot.prototype, "payout", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: RuntimeFrequency }),
    __metadata("design:type", String)
], Pot.prototype, "runtime", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => participation_entity_1.Participation, (p) => p.pot),
    __metadata("design:type", Array)
], Pot.prototype, "participations", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => draw_entity_1.Draw, (d) => d.pot),
    __metadata("design:type", Array)
], Pot.prototype, "draws", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Pot.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Pot.prototype, "updatedAt", void 0);
exports.Pot = Pot = __decorate([
    (0, typeorm_1.Entity)('pots')
], Pot);
//# sourceMappingURL=pot.entity.js.map