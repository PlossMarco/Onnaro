import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { NotificationPreference } from '../entities/notification-preference.entity';
import { User } from '../entities/user.entity';

@Injectable()
export class NotificationPreferencesService {
  constructor(
    @InjectRepository(NotificationPreference)
    private prefRepository: Repository<NotificationPreference>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async getPreferences(userId: number): Promise<NotificationPreference> {
    let prefs = await this.prefRepository.findOne({ where: { userId } });

    if (!prefs) {
      // Create default preferences
      prefs = this.prefRepository.create({ userId });
      prefs = await this.prefRepository.save(prefs);
    }

    return prefs;
  }

  async updatePreferences(userId: number, updates: Partial<NotificationPreference>): Promise<NotificationPreference> {
    let prefs = await this.prefRepository.findOne({ where: { userId } });

    if (!prefs) {
      prefs = this.prefRepository.create({ userId, ...updates });
    } else {
      Object.assign(prefs, updates);
    }

    return this.prefRepository.save(prefs);
  }

  async isNotificationEnabled(userId: number, category: string, type: string): Promise<boolean> {
    const prefs = await this.getPreferences(userId);

    const key = `${category.toLowerCase()}${type.charAt(0).toUpperCase()}${type.slice(1).toLowerCase().replace(/([A-Z])/g, '$1')}`;

    return prefs[key] ?? true;
  }
}
