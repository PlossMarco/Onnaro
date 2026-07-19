interface StripeOAuthToken {
    access_token: string;
    token_type: string;
    stripe_publishable_key: string;
    stripe_user_id: string;
    scope: string;
    livemode: boolean;
    refresh_token?: string;
}
interface StripeAccountInfo {
    id: string;
    object: string;
    type: string;
    email: string;
    country: string;
    charges_enabled: boolean;
    payouts_enabled: boolean;
}
export declare class StripeOAuthService {
    private readonly logger;
    private readonly baseUrl;
    private readonly apiUrl;
    constructor();
    /**
     * Generate Stripe OAuth login URL
     */
    getAuthorizationUrl(redirectUri: string, state: string): string;
    /**
     * Exchange authorization code for access token
     */
    exchangeCodeForToken(code: string): Promise<StripeOAuthToken>;
    /**
     * Get Stripe account info
     */
    getAccountInfo(accessToken: string): Promise<StripeAccountInfo>;
    /**
     * Revoke OAuth token (disconnect account)
     */
    revokeToken(accessToken: string): Promise<void>;
}
export {};
//# sourceMappingURL=stripe-oauth.service.d.ts.map