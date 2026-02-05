import { Currency } from '../../database/entities/wallet-balance.entity';
export declare class TradeCurrencyDto {
    fromCurrency: Currency;
    toCurrency: Currency;
    amount: number;
}
