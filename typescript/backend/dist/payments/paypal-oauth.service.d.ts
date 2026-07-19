interface PayPalOAuthToken {
    access_token: string;
    token_type: string;
    expires_in: number;
    refresh_token?: string;
}
interface PayPalUserInfo {
    user_id: string;
    email: string;
    name?: string;
    verified_account: boolean;
}
export declare class PayPalOAuthService {
    private readonly logger;
    private readonly sandboxUrl;
    private readonly productionUrl;
    private readonly apiUrl;
    constructor();
    /**
     * Generate PayPal OAuth login URL
     * User redirects to this URL to authorize our app
     */
    getAuthorizationUrl(redirectUri: string): string;
    /**
     * Exchange authorization code for access token
     */
    exchangeCodeForToken(code: string, redirectUri: string): Promise<PayPalOAuthToken>;
    /**
     * Get PayPal user info using access token
     */
    getUserInfo(accessToken: string): Promise<PayPalUserInfo>;
    /**
     * Refresh access token
     */
    refreshAccessToken(refreshToken: string): Promise<PayPalOAuthToken>;
}
export {};
//# sourceMappingURL=paypal-oauth.service.d.ts.map