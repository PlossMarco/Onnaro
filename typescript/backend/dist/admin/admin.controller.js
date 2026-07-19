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
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const payment_service_1 = require("../payments/payment.service");
const jwt_guard_1 = require("../auth/jwt.guard");
let AdminController = class AdminController {
    constructor(paymentService) {
        this.paymentService = paymentService;
    }
    // Admin only - get pending withdrawals
    async getPendingWithdrawals(status = 'PENDING') {
        return this.paymentService.getWithdrawalsByStatus(status);
    }
    // Admin only - approve withdrawal
    async approveWithdrawal(id) {
        await this.paymentService.approveWithdrawal(id);
        return { success: true, message: 'Withdrawal approved' };
    }
    // Admin only - reject withdrawal
    async rejectWithdrawal(id) {
        await this.paymentService.rejectWithdrawal(id);
        return { success: true, message: 'Withdrawal rejected' };
    }
    // Admin stats
    async getPaymentStats() {
        return this.paymentService.getPaymentStats();
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Get)('withdrawals'),
    __param(0, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getPendingWithdrawals", null);
__decorate([
    (0, common_1.Post)('withdrawals/:id/approve'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "approveWithdrawal", null);
__decorate([
    (0, common_1.Post)('withdrawals/:id/reject'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "rejectWithdrawal", null);
__decorate([
    (0, common_1.Get)('payments/stats'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getPaymentStats", null);
exports.AdminController = AdminController = __decorate([
    (0, common_1.Controller)('api/admin'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtGuard),
    __metadata("design:paramtypes", [payment_service_1.PaymentService])
], AdminController);
//# sourceMappingURL=admin.controller.js.map