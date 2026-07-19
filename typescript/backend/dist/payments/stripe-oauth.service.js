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
var StripeOAuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.StripeOAuthService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = __importDefault(require("axios"));
let StripeOAuthService = StripeOAuthService_1 = class StripeOAuthService {
    constructor() {
        this.logger = new common_1.Logger(StripeOAuthService_1.name);
        this.baseUrl = 'https://connect.stripe.com';
        this.apiUrl = 'https://api.stripe.com';
    }
    /**
     * Generate Stripe OAuth login URL
     */
    getAuthorizationUrl(redirectUri, state) {
        const params = new URLSearchParams({
            client_id: process.env.STRIPE_CLIENT_ID || '',
            response_type: 'code',
            scope: 'read_write',
            redirect_uri: redirectUri,
            state,
            stripe_landing: 'register',
        });
        return `${this.baseUrl}/oauth/authorize?${params.toString()}`;
    }
    /**
     * Exchange authorization code for access token
     */
    async exchangeCodeForToken(code) {
        try {
            const response = await axios_1.default.post(`${this.apiUrl}/v1/oauth/token`, {
                client_secret: process.env.STRIPE_SECRET_KEY,
                code,
                grant_type: 'authorization_code',
            }, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            });
            return response.data;
        }
        catch (error) {
            this.logger.error('Failed to exchange code for token:', error);
            throw new common_1.BadRequestException('Failed to authenticate with Stripe');
        }
    }
    /**
     * Get Stripe account info
     */
    async getAccountInfo(accessToken) {
        try {
            const response = await axios_1.default.get(`${this.apiUrl}/v1/account`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data;
        }
        catch (error) {
            this.logger.error('Failed to get account info:', error);
            throw new common_1.BadRequestException('Failed to get Stripe account info');
        }
    }
    /**
     * Revoke OAuth token (disconnect account)
     */
    async revokeToken(accessToken) {
        try {
            await axios_1.default.post(`${this.apiUrl}/v1/oauth/deauthorize`, {
                client_id: process.env.STRIPE_CLIENT_ID,
                access_token: accessToken,
            });
            this.logger.log('Stripe token revoked');
        }
        catch (error) {
            this.logger.error('Failed to revoke token:', error);
            throw new common_1.BadRequestException('Failed to disconnect Stripe');
        }
    }
};
exports.StripeOAuthService = StripeOAuthService;
exports.StripeOAuthService = StripeOAuthService = StripeOAuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], StripeOAuthService);
//# sourceMappingURL=stripe-oauth.service.js.map