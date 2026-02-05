import { Repository } from 'typeorm';
import { FXRateCache } from '../database/entities/fx-rate-cache.entity';
import { Currency } from '../database/entities/wallet-balance.entity';
import { HttpService } from '@nestjs/axios';
export declare class FXRateService {
    private fxRateCacheRepository;
    private httpService;
    private readonly logger;
    private readonly API_URL;
    private readonly CACHE_DURATION_MINUTES;
    constructor(fxRateCacheRepository: Repository<FXRateCache>, httpService: HttpService);
    getExchangeRate(baseCurrency: Currency, targetCurrency: Currency): Promise<number>;
    getAllRates(baseCurrency?: Currency): Promise<any>;
    private getCachedRate;
    private fetchRateFromAPI;
    private cacheRate;
    cleanupExpiredCache(): Promise<void>;
    preloadCache(): Promise<void>;
}
