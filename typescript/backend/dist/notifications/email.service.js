"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var EmailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const common_1 = require("@nestjs/common");
const nodemailer = __importStar(require("nodemailer"));
let EmailService = EmailService_1 = class EmailService {
    constructor() {
        this.logger = new common_1.Logger(EmailService_1.name);
        this.initializeTransporter();
    }
    initializeTransporter() {
        // Gmail configuration (or any SMTP provider)
        this.transporter = nodemailer.createTransport({
            service: process.env.SMTP_SERVICE || 'gmail',
            host: process.env.SMTP_HOST,
            port: parseInt(process.env.SMTP_PORT || '587'),
            secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    }
    async sendEmail(options) {
        try {
            await this.transporter.sendMail({
                from: process.env.SMTP_FROM || 'noreply@appglueckspot.com',
                ...options,
            });
            this.logger.log(`Email sent to ${options.to}: ${options.subject}`);
            return true;
        }
        catch (error) {
            this.logger.error(`Failed to send email to ${options.to}:`, error);
            return false;
        }
    }
    async sendWelcomeEmail(email, name) {
        const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; background-color: #f5f5f5; }
            .container { max-width: 600px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; }
            .header { color: #333; text-align: center; margin-bottom: 20px; }
            .button { background-color: #3b82f6; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; display: inline-block; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎰 Welcome to AppGlückspot!</h1>
            </div>
            <p>Hi ${name},</p>
            <p>Your account has been successfully created. You can now start playing and winning in our lotteries!</p>
            <p><strong>What you can do:</strong></p>
            <ul>
              <li>Place stakes on daily, weekly, monthly, and yearly pots</li>
              <li>Earn tickets by logging in daily (+1 ticket)</li>
              <li>Complete 7-day login streaks for bonus rewards (+2 tickets)</li>
              <li>Watch videos to earn exponential ticket rewards (1→2→4→8→16)</li>
              <li>Check your profile and manage your account</li>
            </ul>
            <a href="${process.env.FRONTEND_URL}/login" class="button">Get Started</a>
            <p>Good luck! 🍀</p>
            <hr style="margin-top: 30px; border: none; border-top: 1px solid #eee;">
            <p style="font-size: 12px; color: #999; text-align: center;">AppGlückspot © 2026</p>
          </div>
        </body>
      </html>
    `;
        return this.sendEmail({
            to: email,
            subject: '🎰 Welcome to AppGlückspot!',
            html,
        });
    }
    async sendPasswordResetEmail(email, resetCode) {
        const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; background-color: #f5f5f5; }
            .container { max-width: 600px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; }
            .code { background-color: #f0f0f0; padding: 15px; border-radius: 4px; font-family: monospace; font-size: 18px; letter-spacing: 2px; text-align: center; margin: 20px 0; }
            .warning { background-color: #fef3cd; border: 1px solid #ffc107; padding: 10px; border-radius: 4px; margin: 10px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <h2>🔐 Password Reset Request</h2>
            <p>You requested to reset your password. Use this code to proceed:</p>
            <div class="code">${resetCode}</div>
            <p><strong>This code expires in 1 hour.</strong></p>
            <div class="warning">
              <strong>⚠️ Security Note:</strong> If you didn't request this, you can safely ignore this email.
            </div>
            <hr style="margin-top: 30px; border: none; border-top: 1px solid #eee;">
            <p style="font-size: 12px; color: #999;">AppGlückspot © 2026</p>
          </div>
        </body>
      </html>
    `;
        return this.sendEmail({
            to: email,
            subject: '🔐 Password Reset - AppGlückspot',
            html,
        });
    }
    async sendStakeConfirmation(email, userName, potName, stake) {
        const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; background-color: #f5f5f5; }
            .container { max-width: 600px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; }
            .success { background-color: #d4edda; border: 1px solid #28a745; padding: 15px; border-radius: 4px; margin: 10px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <h2>✅ Stake Confirmed</h2>
            <p>Hi ${userName},</p>
            <div class="success">
              <p><strong>You successfully placed a stake!</strong></p>
              <p><strong>Pot:</strong> ${potName}<br>
              <strong>Stake:</strong> ${stake} ticket(s)</p>
            </div>
            <p>Good luck! May the odds be in your favor. 🍀</p>
            <hr style="margin-top: 30px; border: none; border-top: 1px solid #eee;">
            <p style="font-size: 12px; color: #999;">AppGlückspot © 2026</p>
          </div>
        </body>
      </html>
    `;
        return this.sendEmail({
            to: email,
            subject: `✅ Stake Confirmed - ${potName}`,
            html,
        });
    }
    async sendDrawNotification(email, userName, potName, amount, isWinner) {
        const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; background-color: #f5f5f5; }
            .container { max-width: 600px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; }
            .winner { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px; text-align: center; }
            .loser { background-color: #e2e8f0; padding: 15px; border-radius: 4px; }
          </style>
        </head>
        <body>
          <div class="container">
            ${isWinner
            ? `
              <div class="winner">
                <h1>🎊 YOU WON! 🎊</h1>
                <p style="font-size: 24px; margin: 10px 0;">€${amount.toFixed(2)}</p>
                <p>Congratulations ${userName}!</p>
              </div>
              <p style="margin-top: 20px;">You won <strong>€${amount.toFixed(2)}</strong> on the <strong>${potName}</strong> pot!</p>
              <p>Your winnings have been automatically credited to your account.</p>
            `
            : `
              <div class="loser">
                <h2>📊 Draw Result</h2>
                <p>The ${potName} pot has been drawn.</p>
                <p>Better luck next time! Keep playing and you'll win soon. 🍀</p>
              </div>
            `}
            <hr style="margin-top: 30px; border: none; border-top: 1px solid #eee;">
            <p style="font-size: 12px; color: #999;">AppGlückspot © 2026</p>
          </div>
        </body>
      </html>
    `;
        return this.sendEmail({
            to: email,
            subject: isWinner ? `🏆 You won €${amount.toFixed(2)}!` : `📊 Draw Result - ${potName}`,
            html,
        });
    }
    async sendStreakNotification(email, userName, streakDays) {
        const bonus = streakDays === 7 ? '2 bonus tickets' : `Day ${streakDays} of 7`;
        const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; background-color: #f5f5f5; }
            .container { max-width: 600px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; }
            .streak { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 20px; border-radius: 8px; text-align: center; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="streak">
              <h1>🔥 STREAK MILESTONE! 🔥</h1>
              <p style="font-size: 20px;">${streakDays} Day${streakDays !== 1 ? 's' : ''} Logged In</p>
            </div>
            <p style="margin-top: 20px;">Hi ${userName},</p>
            <p>You've successfully logged in for <strong>${streakDays} consecutive day${streakDays !== 1 ? 's' : ''}</strong>!</p>
            ${streakDays === 7 ? `<p><strong>🎁 You earned 2 bonus tickets!</strong></p>` : ''}
            <p>Keep the streak going! Login tomorrow to continue. 💪</p>
            <hr style="margin-top: 30px; border: none; border-top: 1px solid #eee;">
            <p style="font-size: 12px; color: #999;">AppGlückspot © 2026</p>
          </div>
        </body>
      </html>
    `;
        return this.sendEmail({
            to: email,
            subject: `🔥 ${streakDays} Day Streak!`,
            html,
        });
    }
};
exports.EmailService = EmailService;
exports.EmailService = EmailService = EmailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], EmailService);
//# sourceMappingURL=email.service.js.map