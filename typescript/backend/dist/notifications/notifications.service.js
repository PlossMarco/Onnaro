"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var NotificationsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
let NotificationsService = NotificationsService_1 = class NotificationsService {
    constructor() {
        this.logger = new common_1.Logger(NotificationsService_1.name);
    }
    async sendEmail(payload) {
        try {
            // TODO: Integrate with Nodemailer, SendGrid, AWS SES, etc.
            // For now, just log the email
            this.logger.log(`Email sent to ${payload.to}: ${payload.subject}`);
            return true;
        }
        catch (error) {
            this.logger.error(`Failed to send email to ${payload.to}:`, error);
            return false;
        }
    }
    async sendWelcomeEmail(email, name) {
        const html = `
      <h1>Welcome to AppGlückspot, ${name}!</h1>
      <p>Your account has been successfully created.</p>
      <p>You can now login and start participating in our lotteries!</p>
      <a href="${process.env.FRONTEND_URL}/login">Login Now</a>
    `;
        await this.sendEmail({
            to: email,
            subject: '🎰 Welcome to AppGlückspot!',
            html,
        });
    }
    async sendPasswordResetEmail(email, resetCode) {
        const html = `
      <h1>Password Reset Request</h1>
      <p>You requested to reset your password. Use this code:</p>
      <h2 style="font-family: monospace; letter-spacing: 2px;">${resetCode}</h2>
      <p>This code expires in 1 hour.</p>
      <a href="${process.env.FRONTEND_URL}/reset-password?code=${resetCode}">Reset Password</a>
    `;
        await this.sendEmail({
            to: email,
            subject: '🔐 Password Reset - AppGlückspot',
            html,
        });
    }
    async sendStakeConfirmation(email, userName, potName, stake) {
        const html = `
      <h1>Stake Placed Successfully</h1>
      <p>Hi ${userName},</p>
      <p>You've successfully placed a stake of <strong>${stake} ticket(s)</strong> on the <strong>${potName}</strong> pot!</p>
      <p>Good luck! 🍀</p>
    `;
        await this.sendEmail({
            to: email,
            subject: `✅ Stake Confirmed - ${potName} Pot`,
            html,
        });
    }
    async sendDrawNotification(email, userName, potName, amount) {
        const html = `
      <h1>🎊 You Won!</h1>
      <p>Congratulations ${userName}!</p>
      <p>You won <strong>€${amount.toFixed(2)}</strong> on the <strong>${potName}</strong> pot!</p>
      <p>Your winnings have been credited to your account.</p>
    `;
        await this.sendEmail({
            to: email,
            subject: `🏆 You won €${amount.toFixed(2)}!`,
            html,
        });
    }
    async sendStreakNotification(email, userName, streakDays) {
        const html = `
      <h1>🔥 Streak Bonus!</h1>
      <p>Hi ${userName},</p>
      <p>You've logged in for <strong>${streakDays} consecutive days</strong>!</p>
      ${streakDays === 7 ? '<p>You\'ve earned a special bonus of 2 tickets! 🎉</p>' : ''}
    `;
        await this.sendEmail({
            to: email,
            subject: `🔥 ${streakDays} Day Streak!`,
            html,
        });
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = NotificationsService_1 = __decorate([
    (0, common_1.Injectable)()
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map