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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var StripeService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.StripeService = void 0;
const common_1 = require("@nestjs/common");
const stripe_1 = __importDefault(require("stripe"));
let StripeService = StripeService_1 = class StripeService {
    constructor() {
        this.logger = new common_1.Logger(StripeService_1.name);
        this.stripe = new stripe_1.default(process.env.STRIPE_SECRET_KEY || '', {
            apiVersion: '2023-10-16',
        });
    }
    async verifyBankAccount(bankAccountToken) {
        try {
            // In production, verify with Stripe that token is valid
            // For now, assume token is valid if provided
            return true;
        }
        catch (error) {
            this.logger.error('Bank account verification failed:', error);
            throw new common_1.BadRequestException('Invalid bank account');
        }
    }
    async transferToBank(bankAccountToken, amountInCents) {
        try {
            // Create connected account transfer
            // This requires Stripe Connect setup
            // For MVP, we can use simple transfer or bank account
            const transfer = await this.stripe.transfers.create({
                amount: Math.round(amountInCents * 100), // Convert to cents
                currency: 'eur',
                destination: bankAccountToken, // Connected account ID
                description: 'AppGlückspot withdrawal',
            });
            this.logger.log(`Stripe transfer created: ${transfer.id}`);
            return transfer.id;
        }
        catch (error) {
            this.logger.error('Stripe transfer failed:', error);
            throw new common_1.BadRequestException(`Stripe transfer failed: ${error.message}`);
        }
    }
    async createConnectedAccount(email, country) {
        try {
            const account = await this.stripe.accounts.create({
                type: 'express',
                email,
                country,
                capabilities: {
                    transfers: { requested: true },
                },
            });
            this.logger.log(`Stripe Connect account created: ${account.id}`);
            return account.id;
        }
        catch (error) {
            this.logger.error('Failed to create Stripe Connect account:', error);
            throw new common_1.BadRequestException('Failed to create payment account');
        }
    }
    async getAccountBalance(accountId) {
        try {
            const balance = await this.stripe.balance.retrieve({ stripeAccount: accountId });
            const available = balance.available[0]?.amount || 0;
            return available / 100; // Convert from cents
        }
        catch (error) {
            this.logger.error('Failed to get account balance:', error);
            throw new common_1.BadRequestException('Failed to retrieve balance');
        }
    }
    // Webhook handler for Stripe events
    // @ts-ignore
    async handleWebhook(event) {
        // @ts-ignore
        switch (event.type) {
            case 'transfer.created':
                this.logger.log(`Transfer created: ${event.data.object.id}`);
                break;
            // @ts-ignore
            case 'transfer.failed':
                // @ts-ignore
                this.logger.error(`Transfer failed: ${event.data.object.id}`);
                break;
            case 'account.updated':
                this.logger.log(`Account updated: ${event.data.object.id}`);
                break;
            default:
                this.logger.debug(`Unhandled Stripe event: ${event.type}`);
        }
    }
};
exports.StripeService = StripeService;
exports.StripeService = StripeService = StripeService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], StripeService);
//# sourceMappingURL=stripe.service.js.map