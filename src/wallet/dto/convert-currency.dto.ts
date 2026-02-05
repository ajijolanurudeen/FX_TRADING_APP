
import { IsEnum, IsNumber, IsPositive } from 'class-validator';
import { Currency } from '../../database/entities/wallet-balance.entity'

export class ConvertCurrencyDto {
  @IsEnum(Currency)
  fromCurrency: Currency;

  @IsEnum(Currency)
  toCurrency: Currency;

  @IsNumber()
  @IsPositive()
  amount: number;
}