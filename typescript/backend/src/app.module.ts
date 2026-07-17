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
import { AuthService } from './auth/auth.service';
import { AuditService } from './audit/audit.service';
import { DrawsService } from './draws/draws.service';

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
      entities: [User, Pot, Draw, Participation, AuditLog],
      synchronize: process.env.NODE_ENV !== 'production',
      logging: process.env.NODE_ENV === 'development',
    }),

    // Register entities
    TypeOrmModule.forFeature([User, Pot, Draw, Participation, AuditLog]),

    // JWT
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
      signOptions: { expiresIn: '24h' },
    }),

    // Passport
    PassportModule.register({ defaultStrategy: 'jwt' }),
  ],

  providers: [AuthService, AuditService, DrawsService],
  exports: [AuthService, AuditService, DrawsService],
})
export class AppModule {}
