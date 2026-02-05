import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthModule } from './auth/auth.module';
import { WalletModule } from './wallet/wallet.module';
import { FXRateModule } from './fxrate/fx-rate.module';
import { TransactionModule } from './transactions/transaction.module';
import { EmailModule } from './email/email.module';
import { User } from './database/entities/user.entity';
import { WalletBalance } from './database/entities/wallet-balance.entity';
import { Transaction } from './database/entities/transaction.entity';
import { FXRateCache } from './database/entities/fx-rate-cache.entity';

@Module({
  imports: [
    // Config Module
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Schedule Module
    ScheduleModule.forRoot(),

    // TypeORM Module
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST', 'localhost'),
        port: configService.get('DB_PORT', 5432),
        username: configService.get('DB_USERNAME', 'fx_user'),
        password: configService.get('DB_PASSWORD'),
        database: configService.get('DB_DATABASE', 'fx_trading_db'),
        entities: [User, WalletBalance, Transaction, FXRateCache],
        synchronize: false, // IMPORTANT: Set to false, use SQL script instead
        logging: configService.get('NODE_ENV') === 'development',
        ssl: configService.get('DB_SSL') === 'true' ? { rejectUnauthorized: false } : false,
      }),
      inject: [ConfigService],
    }),

    // Feature Modules
    AuthModule,
    WalletModule,
    FXRateModule,
    TransactionModule,
    EmailModule,
  ],
})
export class AppModule {}
