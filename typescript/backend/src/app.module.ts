import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { User } from './entities/user.entity';
import { Pot } from './entities/pot.entity';
import { Draw } from './entities/draw.entity';
import { Participation } from './entities/participation.entity';
import { AuditLog } from './entities/audit-log.entity';
import { Friend } from './entities/friend.entity';
import { NotificationPreference } from './entities/notification-preference.entity';
import { Wallet } from './entities/wallet.entity';
import { PaymentMethod } from './entities/payment-method.entity';
import { Withdrawal } from './entities/withdrawal.entity';
import { Transaction } from './entities/transaction.entity';
import { ReferralReward } from './entities/referral-reward.entity';
import { AuthService } from './auth/auth.service';
import { AuthController } from './auth/auth.controller';
import { AuditService } from './audit/audit.service';
import { DrawsService } from './draws/draws.service';
import { AnalyticsService } from './analytics/analytics.service';
import { FriendsModule } from './friends/friends.module';
import { ReferralsModule } from './referrals/referrals.module';
import { NotificationPreferencesService } from './notifications/notification-preferences.service';
import { NotificationPreferencesController } from './notifications/notification-preferences.controller';
import { AdminModule } from './admin/admin.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { AntiBotService } from './common/services/anti-bot.service';
import { EmailVerificationService } from './common/services/email-verification.service';
import { EmailService } from './common/services/email.service';
import { RedisService } from './common/services/redis.service';
import { CacheService } from './common/services/cache.service';
// import { AnalyticsModule } from './analytics/analytics.module'; // TODO: Fix analytics return types

@Module({
  imports: [
    // Environment config
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Database
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      username: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_NAME || 'appglueckspot',
      entities: [User, Pot, Draw, Participation, AuditLog, Friend, NotificationPreference, Wallet, PaymentMethod, Withdrawal, Transaction, ReferralReward],
      synchronize: process.env.NODE_ENV !== 'production',
      logging: process.env.NODE_ENV === 'development',
    }),

    // Register entities
    TypeOrmModule.forFeature([User, Pot, Draw, Participation, AuditLog, Friend, NotificationPreference, Wallet, PaymentMethod, Withdrawal, Transaction, ReferralReward]),

    // Feature modules
    FriendsModule,
    ReferralsModule,
    AdminModule,
    AnalyticsModule,

    // JWT
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
      signOptions: { expiresIn: '24h' },
    }),

    // Passport
    PassportModule.register({ defaultStrategy: 'jwt' }),
  ],

  providers: [
    AuthService,
    AuditService,
    DrawsService,
    AnalyticsService,
    NotificationPreferencesService,
    AntiBotService,
    EmailVerificationService,
    EmailService,
    RedisService,
    CacheService,
  ],
  controllers: [AuthController, NotificationPreferencesController],
  exports: [
    AuthService,
    AuditService,
    DrawsService,
    AnalyticsService,
    NotificationPreferencesService,
    AntiBotService,
    EmailService,
    RedisService,
    CacheService,
  ],
})
export class AppModule {}
