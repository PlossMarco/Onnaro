import { NotificationPreferencesService } from './notification-preferences.service';
import { NotificationPreference } from '../entities/notification-preference.entity';
export declare class NotificationPreferencesController {
    private prefsService;
    constructor(prefsService: NotificationPreferencesService);
    getPreferences(req: any): Promise<NotificationPreference>;
    updatePreferences(req: any, updates: Partial<NotificationPreference>): Promise<NotificationPreference>;
}
//# sourceMappingURL=notification-preferences.controller.d.ts.map