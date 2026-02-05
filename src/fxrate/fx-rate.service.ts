
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { FXRateCache } from '../database/entities/fx-rate-cache.entity';
import { Currency } from '../database/entities/wallet-balance.entity';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class FXRateService {
  private readonly logger = new Logger(FXRateService.name);
  private readonly API_URL = 'https://api.exchangerate-api.com/v4/latest';
  private readonly CACHE_DURATION_MINUTES = 15;

  constructor(
    @InjectRepository(FXRateCache)
    private fxRateCacheRepository: Repository<FXRateCache>,
    private httpService: HttpService,
  ) {}

 
  async getExchangeRate(
    baseCurrency: Currency,
    targetCurrency: Currency,
  ): Promise<number> {
    // Same currency - no conversion needed
    if (baseCurrency === targetCurrency) {
      return 1.0;
    }

    // Try to get valid cached rate
    const cached = await this.getCachedRate(baseCurrency, targetCurrency);
    if (cached) {
      this.logger.log(
        `Using cached rate for ${baseCurrency}/${targetCurrency}: ${cached.rate}`,
      );
      return Number(cached.rate);
    }

    // Fetch from external API
    try {
      const rate = await this.fetchRateFromAPI(baseCurrency, targetCurrency);
      await this.cacheRate(baseCurrency, targetCurrency, rate);
      this.logger.log(
        `Fetched new rate for ${baseCurrency}/${targetCurrency}: ${rate}`,
      );
      return rate;
    } catch (error) {
      this.logger.error(
        `Failed to fetch rate for ${baseCurrency}/${targetCurrency}`,
        error.stack,
      );

      // FALLBACK: Try to get any cached rate (even expired)
      const expiredCache = await this.fxRateCacheRepository.findOne({
        where: { baseCurrency, targetCurrency },
      });

      if (expiredCache) {
        this.logger.warn(
          `Using EXPIRED cache rate for ${baseCurrency}/${targetCurrency} due to API failure`,
        );
        return Number(expiredCache.rate);
      }

      // No cache available at all
      throw new Error(
        `Unable to fetch exchange rate for ${baseCurrency}/${targetCurrency}`,
      );
    }
  }

  /**
   * Get all supported currency pairs with their rates
   */
  async getAllRates(baseCurrency: Currency = Currency.NGN): Promise<any> {
    const rates: any = {};

    for (const targetCurrency of Object.values(Currency)) {
      if (targetCurrency === baseCurrency) continue;

      try {
        const rate = await this.getExchangeRate(baseCurrency, targetCurrency);
        rates[targetCurrency] = rate;
      } catch (error) {
        this.logger.error(
          `Failed to get rate for ${baseCurrency}/${targetCurrency}`,
        );
        rates[targetCurrency] = null;
      }
    }

    return {
      baseCurrency,
      rates,
      timestamp: new Date(),
    };
  }

  /**
   * Get cached rate if valid (not expired)
   */
  private async getCachedRate(
    baseCurrency: Currency,
    targetCurrency: Currency,
  ): Promise<FXRateCache | null> {
    const cached = await this.fxRateCacheRepository.findOne({
      where: { baseCurrency, targetCurrency },
    });

    // Check if cache exists and is not expired
    if (cached && cached.expiresAt > new Date()) {
      return cached;
    }

    return null;
  }

  /**
   * Fetch rate from external FX API
   */
  private async fetchRateFromAPI(
    baseCurrency: Currency,
    targetCurrency: Currency,
  ): Promise<number> {
    const url = `${this.API_URL}/${baseCurrency}`;

    try {
      const response = await firstValueFrom(
        this.httpService.get(url, {
          timeout: 5000, // 5 second timeout
        }),
      );

      if (!response.data?.rates?.[targetCurrency]) {
        throw new Error(`Rate not available for ${targetCurrency}`);
      }

      return Number(response.data.rates[targetCurrency]);
    } catch (error) {
      this.logger.error(`API call failed for ${url}`, error.message);
      throw error;
    }
  }

  /**
   * Cache the exchange rate with expiration
   */
  private async cacheRate(
    baseCurrency: Currency,
    targetCurrency: Currency,
    rate: number,
  ): Promise<void> {
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + this.CACHE_DURATION_MINUTES);

    await this.fxRateCacheRepository.upsert(
      {
        baseCurrency,
        targetCurrency,
        rate,
        expiresAt,
      },
      ['baseCurrency', 'targetCurrency'], // Conflict target
    );
  }

  /**
   * Clean up expired cache entries (runs daily at midnight)
   */
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async cleanupExpiredCache() {
    try {
      const result = await this.fxRateCacheRepository.delete({
        expiresAt: LessThan(new Date()),
      });

      this.logger.log(`Cleaned up ${result.affected} expired cache entries`);
    } catch (error) {
      this.logger.error('Failed to cleanup expired cache', error.stack);
    }
  }

  
  async preloadCache() {
    const commonPairs = [
      [Currency.NGN, Currency.USD],
      [Currency.NGN, Currency.EUR],
      [Currency.NGN, Currency.GBP],
      [Currency.USD, Currency.EUR],
      [Currency.USD, Currency.GBP],
    ];

    for (const [base, target] of commonPairs) {
      try {
        await this.getExchangeRate(base as Currency, target as Currency);
      } catch (error) {
        this.logger.error(`Failed to preload ${base}/${target}`, error.message);
      }
    }

    this.logger.log('Cache preloaded for common currency pairs');
  }
}