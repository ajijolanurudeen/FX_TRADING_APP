
import { IsEnum, IsNumber, IsPositive } from 'class-validator';
import { Currency } from '../../database/entities/wallet-balance.entity';

export class TradeCurrencyDto {
  @IsEnum(Currency)
  fromCurrency: Currency;

  @IsEnum(Currency)
  toCurrency: Currency;

  @IsNumber()
  @IsPositive()
  amount: number;
}