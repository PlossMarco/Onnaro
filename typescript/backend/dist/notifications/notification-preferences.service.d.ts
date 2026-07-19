import { Repository } from 'typeorm';
import { NotificationPreference } from '../entities/notification-preference.entity';
import { User } from '../entities/user.entity';
export declare class NotificationPreferencesService {
    private prefRepository;
    private userRepository;
    constructor(prefRepository: Repository<NotificationPreference>, userRepository: Repository<User>);
    getPreferences(userId: number): Promise<NotificationPreference>;
    updatePreferences(userId: number, updates: Partial<NotificationPreference>): Promise<NotificationPreference>;
    isNotificationEnabled(userId: number, category: string, type: string): Promise<boolean>;
}
//# sourceMappingURL=notification-preferences.service.d.ts.map