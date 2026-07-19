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
var PayPalOAuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PayPalOAuthService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = __importDefault(require("axios"));
let PayPalOAuthService = PayPalOAuthService_1 = class PayPalOAuthService {
    constructor() {
        this.logger = new common_1.Logger(PayPalOAuthService_1.name);
        this.sandboxUrl = 'https://www.sandbox.paypal.com';
        this.productionUrl = 'https://www.paypal.com';
        this.apiUrl = process.env.PAYPAL_SANDBOX === 'true'
            ? 'https://api.sandbox.paypal.com'
            : 'https://api.paypal.com';
    }
    /**
     * Generate PayPal OAuth login URL
     * User redirects to this URL to authorize our app
     */
    getAuthorizationUrl(redirectUri) {
        const baseUrl = process.env.PAYPAL_SANDBOX === 'true' ? this.sandboxUrl : this.productionUrl;
        const params = new URLSearchParams({
            client_id: process.env.PAYPAL_CLIENT_ID || '',
            response_type: 'code',
            scope: 'openid profile email https://api.paypal.com/v1/payments/payouts',
            redirect_uri: redirectUri,
            state: Buffer.from(JSON.stringify({ timestamp: Date.now() })).toString('base64'),
        });
        return `${baseUrl}/signin/authorize?${params.toString()}`;
    }
    /**
     * Exchange authorization code for access token
     */
    async exchangeCodeForToken(code, redirectUri) {
        try {
            const response = await axios_1.default.post(`${this.apiUrl}/v1/oauth2/token`, new URLSearchParams({
                grant_type: 'authorization_code',
                code,
                redirect_uri: redirectUri,
            }), {
                auth: {
                    username: process.env.PAYPAL_CLIENT_ID || '',
                    password: process.env.PAYPAL_CLIENT_SECRET || '',
                },
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            });
            return response.data;
        }
        catch (error) {
            this.logger.error('Failed to exchange code for token:', error);
            throw new common_1.BadRequestException('Failed to authenticate with PayPal');
        }
    }
    /**
     * Get PayPal user info using access token
     */
    async getUserInfo(accessToken) {
        try {
            const response = await axios_1.default.get(`${this.apiUrl}/v1/oauth2/token/userinfo`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            });
            return {
                user_id: response.data.user_id,
                email: response.data.email,
                name: response.data.name,
                verified_account: response.data.verified_account || false,
            };
        }
        catch (error) {
            this.logger.error('Failed to get user info:', error);
            throw new common_1.BadRequestException('Failed to get PayPal user info');
        }
    }
    /**
     * Refresh access token
     */
    async refreshAccessToken(refreshToken) {
        try {
            const response = await axios_1.default.post(`${this.apiUrl}/v1/oauth2/token`, new URLSearchParams({
                grant_type: 'refresh_token',
                refresh_token: refreshToken,
            }), {
                auth: {
                    username: process.env.PAYPAL_CLIENT_ID || '',
                    password: process.env.PAYPAL_CLIENT_SECRET || '',
                },
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            });
            return response.data;
        }
        catch (error) {
            this.logger.error('Failed to refresh token:', error);
            throw new common_1.BadRequestException('Failed to refresh PayPal token');
        }
    }
};
exports.PayPalOAuthService = PayPalOAuthService;
exports.PayPalOAuthService = PayPalOAuthService = PayPalOAuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], PayPalOAuthService);
//# sourceMappingURL=paypal-oauth.service.js.map