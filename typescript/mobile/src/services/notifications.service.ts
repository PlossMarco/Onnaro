import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { client } from '../api/client';

interface PushNotification {
  title: string;
  body: string;
  data?: Record<string, any>;
}

class NotificationsService {
  private expoPushToken: string | null = null;
  private responseSubscription: Notifications.EventSubscription | null = null;

  async initialize(): Promise<void> {
    if (!Device.isDevice) {
      console.warn('Push notifications only work on physical devices');
      return;
    }

    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.warn('Failed to get push notification permission');
        return;
      }

      // Get Expo push token
      const token = await Notifications.getExpoPushTokenAsync({
        projectId: Constants.expoConfig?.extra?.eas?.projectId,
      });

      this.expoPushToken = token.data;
      console.log('Expo Push Token:', this.expoPushToken);

      // Send token to backend for storage
      await this.registerPushToken(this.expoPushToken);

      // Setup notification handlers
      this.setupNotificationHandlers();
    } catch (error) {
      console.error('Failed to initialize notifications:', error);
    }
  }

  private async registerPushToken(token: string): Promise<void> {
    try {
      // TODO: Create endpoint on backend to store push token
      // await client.post('/users/push-token', { token });
    } catch (error) {
      console.error('Failed to register push token:', error);
    }
  }

  private setupNotificationHandlers(): void {
    // Handle notification when app is foreground. shouldShowAlert is
    // deprecated — banner and list are now decided separately.
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });

    // Handle notification when user taps on it
    this.responseSubscription?.remove();
    this.responseSubscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        this.handleNotificationResponse(response);
      },
    );
  }

  /** Detach the tap handler, e.g. on logout. */
  teardown(): void {
    this.responseSubscription?.remove();
    this.responseSubscription = null;
  }

  private handleNotificationResponse(response: Notifications.NotificationResponse): void {
    const { notification } = response;
    const data = notification.request.content.data;

    console.log('Notification response:', data);

    if (!data) {
      return;
    }

    // Handle deep linking based on notification type
    if (data.type === 'draw_result') {
      // Navigate to winners screen
      console.log('Draw result:', data.drawId);
    } else if (data.type === 'stake_confirmation') {
      // Navigate to stake screen
      console.log('Stake confirmation:', data.stakId);
    } else if (data.type === 'account_message') {
      // Show message dialog
      console.log('Account message:', data.message);
    }
  }

  async sendLocalNotification(notification: PushNotification): Promise<void> {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: notification.title,
        body: notification.body,
        data: notification.data || {},
        sound: 'default',
        badge: 1,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 1,
      },
    });
  }

  // High-level notification methods
  async notifyDrawResult(
    potName: string,
    isWinner: boolean,
    amount?: number,
  ): Promise<void> {
    if (isWinner && amount) {
      await this.sendLocalNotification({
        title: '🎊 You Won!',
        body: `Congratulations! You won €${amount.toFixed(2)} on the ${potName} pot!`,
        data: {
          type: 'draw_result',
          potName,
          amount,
        },
      });
    } else {
      await this.sendLocalNotification({
        title: '📊 Draw Result',
        body: `The ${potName} pot has been drawn. Better luck next time!`,
        data: {
          type: 'draw_result',
          potName,
        },
      });
    }
  }

  async notifyStakeConfirmation(potName: string, stake: number): Promise<void> {
    await this.sendLocalNotification({
      title: '✅ Stake Confirmed',
      body: `You placed ${stake} ticket(s) on the ${potName} pot`,
      data: {
        type: 'stake_confirmation',
        potName,
        stake,
      },
    });
  }

  async notifyLoginBonus(tickets: number): Promise<void> {
    await this.sendLocalNotification({
      title: '🎁 Daily Bonus',
      body: `You earned ${tickets} ticket(s) for logging in!`,
      data: {
        type: 'login_bonus',
        tickets,
      },
    });
  }

  async notifyStreakMilestone(days: number): Promise<void> {
    const message = days === 7 ? 'You completed a 7-day streak! Claim your bonus!' : `${days} day login streak!`;
    await this.sendLocalNotification({
      title: '🔥 Streak Achievement',
      body: message,
      data: {
        type: 'streak_milestone',
        days,
      },
    });
  }

  async notifyDrawReminder(potName: string, minutesUntilDraw: number): Promise<void> {
    await this.sendLocalNotification({
      title: '⏰ Draw Reminder',
      body: `The ${potName} pot will be drawn in ${minutesUntilDraw} minutes!`,
      data: {
        type: 'draw_reminder',
        potName,
        minutesUntilDraw,
      },
    });
  }

  getPushToken(): string | null {
    return this.expoPushToken;
  }
}

export const notificationsService = new NotificationsService();
