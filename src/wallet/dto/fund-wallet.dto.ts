import { IsEnum, IsNumber, IsPositive } from 'class-validator';
import { Currency } from '../../database/entities/wallet-balance.entity';

export class FundWalletDto {
  @IsEnum(Currency)
  currency: Currency;

  @IsNumber()
  @IsPositive()
  amount: number;
}
