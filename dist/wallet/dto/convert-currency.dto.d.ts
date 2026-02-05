import { Currency } from '../../database/entities/wallet-balance.entity';
export declare class ConvertCurrencyDto {
    fromCurrency: Currency;
    toCurrency: Currency;
    amount: number;
}
