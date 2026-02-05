// wallet/wallet.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WalletController } from './wallet.controller';
import { WalletService } from './wallet.service';
import { WalletBalance } from '../database/entities/wallet-balance.entity';
import { Transaction } from '../database/entities/transaction.entity';
import { FXRateModule } from '../fxrate/fx-rate.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([WalletBalance, Transaction]),
    FXRateModule,
  ],
  controllers: [WalletController],
  providers: [WalletService],
  exports: [WalletService],
})
export class WalletModule {}