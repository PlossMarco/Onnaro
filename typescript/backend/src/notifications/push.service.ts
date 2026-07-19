import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { NotificationPreferencesService } from './notification-preferences.service';

interface PushMessage {
  to: string; // Expo push token
  sound: 'default';
  title: string;
  body: string;
  data?: Record<string, string>;
  badge?: number;
}

@Injectable()
export class PushService {
  private readonly logger = new Logger(PushService.name);
  private readonly EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';

  constructor(private notificationPrefsService: NotificationPreferencesService) {}

  async sendPushNotification(
    userId: number,
    pushToken: string,
    category: string,
    type: string,
    title: string,
    body: string,
    data?: Record<string, string>,
  ): Promise<boolean> {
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

      const message: PushMessage = {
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

      const response = await axios.post(this.EXPO_PUSH_URL, message, {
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
        } else {
          this.logger.error(`Push failed: ${result.message}`);
          return false;
        }
      }

      return true;
    } catch (error) {
      this.logger.error(`Failed to send push notification:`, error);
      return false;
    }
  }

  // === LOTTERY NOTIFICATIONS ===

  async sendDrawStarting(userId: number, pushToken: string, potName: string): Promise<boolean> {
    return this.sendPushNotification(
      userId,
      pushToken,
      'LOTTERY',
      'drawStarting',
      '🎰 Ziehung steht an!',
      `Die ${potName} Ziehung startet in 5 Minuten!`,
      { potName },
    );
  }

  async sendWinnerNotification(userId: number, pushToken: string, potName: string, amount: number): Promise<boolean> {
    return this.sendPushNotification(
      userId,
      pushToken,
      'LOTTERY',
      'winner',
      '🏆 Du hast gewonnen!',
      `Glückwunsch! Du hast €${amount.toFixed(2)} gewonnen!`,
      { potName, amount: amount.toString() },
    );
  }

  // === ACCOUNT NOTIFICATIONS ===

  async sendWithdrawalApproved(userId: number, pushToken: string, amount: number): Promise<boolean> {
    return this.sendPushNotification(
      userId,
      pushToken,
      'ACCOUNT',
      'withdrawalApproved',
      '✅ Auszahlung genehmigt',
      `Deine Auszahlung von €${amount.toFixed(2)} wurde genehmigt!`,
      { amount: amount.toString() },
    );
  }

  async sendWithdrawalCompleted(userId: number, pushToken: string, amount: number): Promise<boolean> {
    return this.sendPushNotification(
      userId,
      pushToken,
      'ACCOUNT',
      'withdrawalCompleted',
      '💰 Auszahlung abgeschlossen',
      `€${amount.toFixed(2)} wurde erfolgreich auf dein Konto übertragen!`,
      { amount: amount.toString() },
    );
  }

  async sendWithdrawalFailed(userId: number, pushToken: string, amount: number, reason: string): Promise<boolean> {
    return this.sendPushNotification(
      userId,
      pushToken,
      'ACCOUNT',
      'withdrawalFailed',
      '❌ Auszahlung fehlgeschlagen',
      `Deine Auszahlung ist fehlgeschlagen. Grund: ${reason}`,
      { amount: amount.toString(), reason },
    );
  }

  // === SOCIAL NOTIFICATIONS ===

  async sendFriendWon(userId: number, pushToken: string, friendName: string, amount: number): Promise<boolean> {
    return this.sendPushNotification(
      userId,
      pushToken,
      'SOCIAL',
      'friendWon',
      `🎉 ${friendName} hat gewonnen!`,
      `Dein Freund ${friendName} hat €${amount.toFixed(2)} gewonnen!`,
      { friendName, amount: amount.toString() },
    );
  }

  async sendPositionChanged(userId: number, pushToken: string, newPosition: number): Promise<boolean> {
    return this.sendPushNotification(
      userId,
      pushToken,
      'SOCIAL',
      'positionChanged',
      `📊 Leaderboard Update`,
      `Du bist jetzt auf Platz ${newPosition}!`,
      { position: newPosition.toString() },
    );
  }

  // === PROMOTIONS ===

  async sendPromotion(userId: number, pushToken: string, title: string, message: string): Promise<boolean> {
    return this.sendPushNotification(userId, pushToken, 'PROMOTIONS', 'promotion', title, message);
  }

  // === SYSTEM ===

  async sendSystemAlert(userId: number, pushToken: string, message: string): Promise<boolean> {
    return this.sendPushNotification(
      userId,
      pushToken,
      'SYSTEM',
      'alert',
      '⚠️ Systemwarnung',
      message,
    );
  }
}
