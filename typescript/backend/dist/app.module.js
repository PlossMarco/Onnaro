"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const jwt_1 = require("@nestjs/jwt");
const passport_1 = require("@nestjs/passport");
const user_entity_1 = require("./entities/user.entity");
const pot_entity_1 = require("./entities/pot.entity");
const draw_entity_1 = require("./entities/draw.entity");
const participation_entity_1 = require("./entities/participation.entity");
const audit_log_entity_1 = require("./entities/audit-log.entity");
const friend_entity_1 = require("./entities/friend.entity");
const notification_preference_entity_1 = require("./entities/notification-preference.entity");
const wallet_entity_1 = require("./entities/wallet.entity");
const payment_method_entity_1 = require("./entities/payment-method.entity");
const withdrawal_entity_1 = require("./entities/withdrawal.entity");
const transaction_entity_1 = require("./entities/transaction.entity");
const auth_service_1 = require("./auth/auth.service");
const audit_service_1 = require("./audit/audit.service");
const draws_service_1 = require("./draws/draws.service");
const friends_module_1 = require("./friends/friends.module");
const notification_preferences_service_1 = require("./notifications/notification-preferences.service");
const notification_preferences_controller_1 = require("./notifications/notification-preferences.controller");
const admin_module_1 = require("./admin/admin.module");
// import { AnalyticsModule } from './analytics/analytics.module'; // TODO: Fix analytics return types
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            // Environment config
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
            }),
            // Database
            typeorm_1.TypeOrmModule.forRoot({
                type: 'postgres',
                host: process.env.DB_HOST || 'localhost',
                port: parseInt(process.env.DB_PORT || '5432'),
                username: process.env.DB_USER || 'postgres',
                password: process.env.DB_PASSWORD || 'postgres',
                database: process.env.DB_NAME || 'appglueckspot',
                entities: [user_entity_1.User, pot_entity_1.Pot, draw_entity_1.Draw, participation_entity_1.Participation, audit_log_entity_1.AuditLog, friend_entity_1.Friend, notification_preference_entity_1.NotificationPreference, wallet_entity_1.Wallet, payment_method_entity_1.PaymentMethod, withdrawal_entity_1.Withdrawal, transaction_entity_1.Transaction],
                synchronize: process.env.NODE_ENV !== 'production',
                logging: process.env.NODE_ENV === 'development',
            }),
            // Register entities
            typeorm_1.TypeOrmModule.forFeature([user_entity_1.User, pot_entity_1.Pot, draw_entity_1.Draw, participation_entity_1.Participation, audit_log_entity_1.AuditLog, friend_entity_1.Friend, notification_preference_entity_1.NotificationPreference, wallet_entity_1.Wallet, payment_method_entity_1.PaymentMethod, withdrawal_entity_1.Withdrawal, transaction_entity_1.Transaction]),
            // Feature modules
            friends_module_1.FriendsModule,
            admin_module_1.AdminModule,
            // JWT
            jwt_1.JwtModule.register({
                secret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
                signOptions: { expiresIn: '24h' },
            }),
            // Passport
            passport_1.PassportModule.register({ defaultStrategy: 'jwt' }),
        ],
        providers: [auth_service_1.AuthService, audit_service_1.AuditService, draws_service_1.DrawsService, notification_preferences_service_1.NotificationPreferencesService],
        controllers: [notification_preferences_controller_1.NotificationPreferencesController],
        exports: [auth_service_1.AuthService, audit_service_1.AuditService, draws_service_1.DrawsService, notification_preferences_service_1.NotificationPreferencesService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map