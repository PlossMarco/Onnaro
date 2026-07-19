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
var PushService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PushService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = __importDefault(require("axios"));
const notification_preferences_service_1 = require("./notification-preferences.service");
let PushService = PushService_1 = class PushService {
    constructor(notificationPrefsService) {
        this.notificationPrefsService = notificationPrefsService;
        this.logger = new common_1.Logger(PushService_1.name);
        this.EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';
    }
    async sendPushNotification(userId, pushToken, category, type, title, body, data) {
        try {
            // Check if user has this notification enabled
            const isEnabled = await this.notificationPrefsService.isNotificationEnabled(userId, category, type);
            if (!isEnabled) {
                this.logger.log(`Push notification disabled for user ${userId} - ${category}:${type}`);
                return false;
            }
            if (!pushToken) {
                this.logger.warn(`No push token for user ${userId}`);
                return false;
            }
            const message = {
                to: pushToken,
                sound: 'default',
                title,
                body,
                data: {
                    category,
                    type,
                    userId: String(userId),
                    ...data,
                },
            };
            const response = await axios_1.default.post(this.EXPO_PUSH_URL, message, {
                headers: {
                    Accept: 'application/json',
                    'Accept-Encoding': 'gzip, deflate',
                    'Content-Type': 'application/json',
                },
            });
            if (response.data.data && response.data.data.length > 0) {
                const result = response.data.data[0];
                if (result.status === 'ok') {
                    this.logger.log(`Push sent to ${pushToken.substring(0, 20)}... - ${title}`);
                    return true;
                }
                else {
                    this.logger.error(`Push failed: ${result.message}`);
                    return false;
                }
            }
            return true;
        }
        catch (error) {
            this.logger.error(`Failed to send push notification:`, error);
            return false;
        }
    }
    // === LOTTERY NOTIFICATIONS ===
    async sendDrawStarting(userId, pushToken, potName) {
        return this.sendPushNotification(userId, pushToken, 'LOTTERY', 'drawStarting', '🎰 Ziehung steht an!', `Die ${potName} Ziehung startet in 5 Minuten!`, { potName });
    }
    async sendWinnerNotification(userId, pushToken, potName, amount) {
        return this.sendPushNotification(userId, pushToken, 'LOTTERY', 'winner', '🏆 Du hast gewonnen!', `Glückwunsch! Du hast €${amount.toFixed(2)} gewonnen!`, { potName, amount: amount.toString() });
    }
    // === ACCOUNT NOTIFICATIONS ===
    async sendWithdrawalApproved(userId, pushToken, amount) {
        return this.sendPushNotification(userId, pushToken, 'ACCOUNT', 'withdrawalApproved', '✅ Auszahlung genehmigt', `Deine Auszahlung von €${amount.toFixed(2)} wurde genehmigt!`, { amount: amount.toString() });
    }
    async sendWithdrawalCompleted(userId, pushToken, amount) {
        return this.sendPushNotification(userId, pushToken, 'ACCOUNT', 'withdrawalCompleted', '💰 Auszahlung abgeschlossen', `€${amount.toFixed(2)} wurde erfolgreich auf dein Konto übertragen!`, { amount: amount.toString() });
    }
    async sendWithdrawalFailed(userId, pushToken, amount, reason) {
        return this.sendPushNotification(userId, pushToken, 'ACCOUNT', 'withdrawalFailed', '❌ Auszahlung fehlgeschlagen', `Deine Auszahlung ist fehlgeschlagen. Grund: ${reason}`, { amount: amount.toString(), reason });
    }
    // === SOCIAL NOTIFICATIONS ===
    async sendFriendWon(userId, pushToken, friendName, amount) {
        return this.sendPushNotification(userId, pushToken, 'SOCIAL', 'friendWon', `🎉 ${friendName} hat gewonnen!`, `Dein Freund ${friendName} hat €${amount.toFixed(2)} gewonnen!`, { friendName, amount: amount.toString() });
    }
    async sendPositionChanged(userId, pushToken, newPosition) {
        return this.sendPushNotification(userId, pushToken, 'SOCIAL', 'positionChanged', `📊 Leaderboard Update`, `Du bist jetzt auf Platz ${newPosition}!`, { position: newPosition.toString() });
    }
    // === PROMOTIONS ===
    async sendPromotion(userId, pushToken, title, message) {
        return this.sendPushNotification(userId, pushToken, 'PROMOTIONS', 'promotion', title, message);
    }
    // === SYSTEM ===
    async sendSystemAlert(userId, pushToken, message) {
        return this.sendPushNotification(userId, pushToken, 'SYSTEM', 'alert', '⚠️ Systemwarnung', message);
    }
};
exports.PushService = PushService;
exports.PushService = PushService = PushService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [notification_preferences_service_1.NotificationPreferencesService])
], PushService);
//# sourceMappingURL=push.service.js.map