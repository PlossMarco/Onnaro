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
exports.PaymentController = void 0;
const common_1 = require("@nestjs/common");
const payment_service_1 = require("./payment.service");
const paypal_oauth_service_1 = require("./paypal-oauth.service");
const stripe_oauth_service_1 = require("./stripe-oauth.service");
const jwt_guard_1 = require("../auth/jwt.guard");
let PaymentController = class PaymentController {
    constructor(paymentService, paypalOAuthService, stripeOAuthService) {
        this.paymentService = paymentService;
        this.paypalOAuthService = paypalOAuthService;
        this.stripeOAuthService = stripeOAuthService;
    }
    // === Wallet ===
    async getWallet(req) {
        return this.paymentService.getWallet(req.user.id);
    }
    // === Payment Methods ===
    async getPaymentMethods(req) {
        return this.paymentService.getPaymentMethods(req.user.id);
    }
    async addPaymentMethod(req, body) {
        return this.paymentService.addPaymentMethod(req.user.id, body.type, body.identifier, body.displayName);
    }
    // === Withdrawals ===
    async requestWithdrawal(req, body) {
        // Auto-approve if payment method is verified via OAuth
        return this.paymentService.requestWithdrawalAndAutoApprove(req.user.id, body.amount, body.paymentMethodId);
    }
    async getWithdrawals(req) {
        return this.paymentService.getWithdrawals(req.user.id);
    }
    async getWithdrawal(req, id) {
        // TODO: Implement get single withdrawal with user check
        return null;
    }
    // === Transaction History ===
    async getTransactionHistory(req, body) {
        return this.paymentService.getTransactionHistory(req.user.id, body?.limit || 50);
    }
    // === OAuth Integration ===
    async getPayPalAuthUrl(req) {
        const redirectUri = `${process.env.BACKEND_URL}/api/payments/oauth/paypal/callback`;
        const authUrl = this.paypalOAuthService.getAuthorizationUrl(redirectUri);
        return { authUrl };
    }
    async paypalCallback(code, req) {
        try {
            const redirectUri = `${process.env.BACKEND_URL}/api/payments/oauth/paypal/callback`;
            const tokenData = await this.paypalOAuthService.exchangeCodeForToken(code, redirectUri);
            const userInfo = await this.paypalOAuthService.getUserInfo(tokenData.access_token);
            // Save payment method
            const method = await this.paymentService.connectPayPalAccount(req.user.id, userInfo, tokenData);
            // Redirect to frontend with success
            return { url: `${process.env.FRONTEND_URL}/profile?payment=paypal-connected&method=${method.id}` };
        }
        catch (error) {
            return { url: `${process.env.FRONTEND_URL}/profile?payment=error&reason=${error.message}` };
        }
    }
    async getStripeAuthUrl(req) {
        const redirectUri = `${process.env.BACKEND_URL}/api/payments/oauth/stripe/callback`;
        const state = Buffer.from(JSON.stringify({ userId: req.user.id, timestamp: Date.now() })).toString('base64');
        const authUrl = this.stripeOAuthService.getAuthorizationUrl(redirectUri, state);
        return { authUrl };
    }
    async stripeCallback(code, state, req) {
        try {
            const tokenData = await this.stripeOAuthService.exchangeCodeForToken(code);
            const accountInfo = await this.stripeOAuthService.getAccountInfo(tokenData.access_token);
            // Parse user ID from state
            const stateData = JSON.parse(Buffer.from(state, 'base64').toString());
            // Save payment method
            const method = await this.paymentService.connectStripeAccount(stateData.userId, accountInfo, tokenData);
            return { url: `${process.env.FRONTEND_URL}/profile?payment=stripe-connected&method=${method.id}` };
        }
        catch (error) {
            return { url: `${process.env.FRONTEND_URL}/profile?payment=error&reason=${error.message}` };
        }
    }
    async disconnectPaymentMethod(methodId, req) {
        await this.paymentService.disconnectPaymentMethod(req.user.id, methodId);
        return { success: true, message: 'Payment method disconnected' };
    }
};
exports.PaymentController = PaymentController;
__decorate([
    (0, common_1.Get)('wallet'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "getWallet", null);
__decorate([
    (0, common_1.Get)('payment-methods'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "getPaymentMethods", null);
__decorate([
    (0, common_1.Post)('payment-methods'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "addPaymentMethod", null);
__decorate([
    (0, common_1.Post)('withdrawals'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "requestWithdrawal", null);
__decorate([
    (0, common_1.Get)('withdrawals'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "getWithdrawals", null);
__decorate([
    (0, common_1.Get)('withdrawals/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "getWithdrawal", null);
__decorate([
    (0, common_1.Get)('transactions'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "getTransactionHistory", null);
__decorate([
    (0, common_1.Get)('oauth/paypal/auth-url'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "getPayPalAuthUrl", null);
__decorate([
    (0, common_1.Get)('oauth/paypal/callback'),
    (0, common_1.Redirect)(),
    __param(0, (0, common_1.Query)('code')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "paypalCallback", null);
__decorate([
    (0, common_1.Get)('oauth/stripe/auth-url'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "getStripeAuthUrl", null);
__decorate([
    (0, common_1.Get)('oauth/stripe/callback'),
    (0, common_1.Redirect)(),
    __param(0, (0, common_1.Query)('code')),
    __param(1, (0, common_1.Query)('state')),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "stripeCallback", null);
__decorate([
    (0, common_1.Post)('disconnect/:methodId'),
    __param(0, (0, common_1.Param)('methodId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "disconnectPaymentMethod", null);
exports.PaymentController = PaymentController = __decorate([
    (0, common_1.Controller)('api/payments'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtGuard),
    __metadata("design:paramtypes", [payment_service_1.PaymentService,
        paypal_oauth_service_1.PayPalOAuthService,
        stripe_oauth_service_1.StripeOAuthService])
], PaymentController);
//# sourceMappingURL=payment.controller.js.map