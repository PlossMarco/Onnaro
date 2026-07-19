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
var PayPalService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PayPalService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = __importDefault(require("axios"));
let PayPalService = PayPalService_1 = class PayPalService {
    constructor() {
        this.logger = new common_1.Logger(PayPalService_1.name);
        const baseURL = process.env.PAYPAL_SANDBOX === 'true'
            ? 'https://api.sandbox.paypal.com'
            : 'https://api.paypal.com';
        this.client = axios_1.default.create({
            baseURL,
            auth: {
                username: process.env.PAYPAL_CLIENT_ID || '',
                password: process.env.PAYPAL_CLIENT_SECRET || '',
            },
        });
        this.tokenExpiresAt = new Date(0);
    }
    async getAccessToken() {
        // Return cached token if still valid
        if (this.accessToken && this.tokenExpiresAt > new Date()) {
            return this.accessToken;
        }
        try {
            const response = await this.client.post('/v1/oauth2/token', 'grant_type=client_credentials', {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            });
            this.accessToken = response.data.access_token;
            this.tokenExpiresAt = new Date(Date.now() + response.data.expires_in * 1000);
            return this.accessToken;
        }
        catch (error) {
            this.logger.error('Failed to get PayPal access token:', error);
            throw new common_1.BadRequestException('Failed to authenticate with PayPal');
        }
    }
    async verifyEmail(email) {
        try {
            // In production, you could verify the email exists in PayPal
            // For now, just validate format
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                throw new common_1.BadRequestException('Invalid email format');
            }
            return true;
        }
        catch (error) {
            this.logger.error('Email verification failed:', error);
            throw new common_1.BadRequestException('Invalid email address');
        }
    }
    async sendMoney(email, amount) {
        try {
            const token = await this.getAccessToken();
            const payoutRequest = {
                email_subject: 'AppGlückspot Withdrawal',
                email_message: `You have received €${amount.toFixed(2)} from AppGlückspot lottery winnings.`,
                recipient_type: 'EMAIL',
                recipients: [
                    {
                        recipient_wallet: 'PAYPAL',
                        amount: {
                            value: amount.toFixed(2),
                            currency: 'EUR',
                        },
                        receiver: email,
                        note: 'Lottery winnings',
                    },
                ],
            };
            const response = await this.client.post('/v1/payments/payouts', payoutRequest, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            const batchId = response.data.batch_header.payout_batch_id;
            this.logger.log(`PayPal payout created: ${batchId}`);
            return batchId;
        }
        catch (error) {
            this.logger.error('PayPal payout failed:', error);
            throw new common_1.BadRequestException(`PayPal transfer failed: ${error.message}`);
        }
    }
    async getPayoutStatus(batchId) {
        try {
            const token = await this.getAccessToken();
            const response = await this.client.get(`/v1/payments/payouts/${batchId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            return response.data.batch_header.batch_status;
        }
        catch (error) {
            this.logger.error('Failed to get payout status:', error);
            throw new common_1.BadRequestException('Failed to retrieve payout status');
        }
    }
    // Webhook handler for PayPal Instant Payment Notifications (IPN)
    async handleWebhook(data) {
        const txnId = data.txn_id;
        const status = data.payment_status;
        switch (status) {
            case 'Completed':
                this.logger.log(`PayPal transaction completed: ${txnId}`);
                break;
            case 'Failed':
                this.logger.error(`PayPal transaction failed: ${txnId}`);
                break;
            case 'Pending':
                this.logger.log(`PayPal transaction pending: ${txnId}`);
                break;
            default:
                this.logger.debug(`PayPal transaction status: ${status}`);
        }
    }
};
exports.PayPalService = PayPalService;
exports.PayPalService = PayPalService = PayPalService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], PayPalService);
//# sourceMappingURL=paypal.service.js.map