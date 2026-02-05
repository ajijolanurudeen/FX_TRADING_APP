import { Currency } from './wallet-balance.entity';
export declare class FXRateCache {
    id: string;
    baseCurrency: Currency;
    targetCurrency: Currency;
    rate: number;
    cachedAt: Date;
    expiresAt: Date;
}
