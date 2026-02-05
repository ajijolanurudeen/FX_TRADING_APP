"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var FXRateService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FXRateService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const fx_rate_cache_entity_1 = require("../database/entities/fx-rate-cache.entity");
const wallet_balance_entity_1 = require("../database/entities/wallet-balance.entity");
const axios_1 = require("@nestjs/axios");
const rxjs_1 = require("rxjs");
const schedule_1 = require("@nestjs/schedule");
let FXRateService = FXRateService_1 = class FXRateService {
    constructor(fxRateCacheRepository, httpService) {
        this.fxRateCacheRepository = fxRateCacheRepository;
        this.httpService = httpService;
        this.logger = new common_1.Logger(FXRateService_1.name);
        this.API_URL = 'https://api.exchangerate-api.com/v4/latest';
        this.CACHE_DURATION_MINUTES = 15;
    }
    async getExchangeRate(baseCurrency, targetCurrency) {
        if (baseCurrency === targetCurrency) {
            return 1.0;
        }
        const cached = await this.getCachedRate(baseCurrency, targetCurrency);
        if (cached) {
            this.logger.log(`Using cached rate for ${baseCurrency}/${targetCurrency}: ${cached.rate}`);
            return Number(cached.rate);
        }
        try {
            const rate = await this.fetchRateFromAPI(baseCurrency, targetCurrency);
            await this.cacheRate(baseCurrency, targetCurrency, rate);
            this.logger.log(`Fetched new rate for ${baseCurrency}/${targetCurrency}: ${rate}`);
            return rate;
        }
        catch (error) {
            this.logger.error(`Failed to fetch rate for ${baseCurrency}/${targetCurrency}`, error.stack);
            const expiredCache = await this.fxRateCacheRepository.findOne({
                where: { baseCurrency, targetCurrency },
            });
            if (expiredCache) {
                this.logger.warn(`Using EXPIRED cache rate for ${baseCurrency}/${targetCurrency} due to API failure`);
                return Number(expiredCache.rate);
            }
            throw new Error(`Unable to fetch exchange rate for ${baseCurrency}/${targetCurrency}`);
        }
    }
    async getAllRates(baseCurrency = wallet_balance_entity_1.Currency.NGN) {
        const rates = {};
        for (const targetCurrency of Object.values(wallet_balance_entity_1.Currency)) {
            if (targetCurrency === baseCurrency)
                continue;
            try {
                const rate = await this.getExchangeRate(baseCurrency, targetCurrency);
                rates[targetCurrency] = rate;
            }
            catch (error) {
                this.logger.error(`Failed to get rate for ${baseCurrency}/${targetCurrency}`);
                rates[targetCurrency] = null;
            }
        }
        return {
            baseCurrency,
            rates,
            timestamp: new Date(),
        };
    }
    async getCachedRate(baseCurrency, targetCurrency) {
        const cached = await this.fxRateCacheRepository.findOne({
            where: { baseCurrency, targetCurrency },
        });
        if (cached && cached.expiresAt > new Date()) {
            return cached;
        }
        return null;
    }
    async fetchRateFromAPI(baseCurrency, targetCurrency) {
        const url = `${this.API_URL}/${baseCurrency}`;
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.get(url, {
                timeout: 5000,
            }));
            if (!response.data?.rates?.[targetCurrency]) {
                throw new Error(`Rate not available for ${targetCurrency}`);
            }
            return Number(response.data.rates[targetCurrency]);
        }
        catch (error) {
            this.logger.error(`API call failed for ${url}`, error.message);
            throw error;
        }
    }
    async cacheRate(baseCurrency, targetCurrency, rate) {
        const expiresAt = new Date();
        expiresAt.setMinutes(expiresAt.getMinutes() + this.CACHE_DURATION_MINUTES);
        await this.fxRateCacheRepository.upsert({
            baseCurrency,
            targetCurrency,
            rate,
            expiresAt,
        }, ['baseCurrency', 'targetCurrency']);
    }
    async cleanupExpiredCache() {
        try {
            const result = await this.fxRateCacheRepository.delete({
                expiresAt: (0, typeorm_2.LessThan)(new Date()),
            });
            this.logger.log(`Cleaned up ${result.affected} expired cache entries`);
        }
        catch (error) {
            this.logger.error('Failed to cleanup expired cache', error.stack);
        }
    }
    async preloadCache() {
        const commonPairs = [
            [wallet_balance_entity_1.Currency.NGN, wallet_balance_entity_1.Currency.USD],
            [wallet_balance_entity_1.Currency.NGN, wallet_balance_entity_1.Currency.EUR],
            [wallet_balance_entity_1.Currency.NGN, wallet_balance_entity_1.Currency.GBP],
            [wallet_balance_entity_1.Currency.USD, wallet_balance_entity_1.Currency.EUR],
            [wallet_balance_entity_1.Currency.USD, wallet_balance_entity_1.Currency.GBP],
        ];
        for (const [base, target] of commonPairs) {
            try {
                await this.getExchangeRate(base, target);
            }
            catch (error) {
                this.logger.error(`Failed to preload ${base}/${target}`, error.message);
            }
        }
        this.logger.log('Cache preloaded for common currency pairs');
    }
};
exports.FXRateService = FXRateService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_DAY_AT_MIDNIGHT),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], FXRateService.prototype, "cleanupExpiredCache", null);
exports.FXRateService = FXRateService = FXRateService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(fx_rate_cache_entity_1.FXRateCache)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        axios_1.HttpService])
], FXRateService);
//# sourceMappingURL=fx-rate.service.js.map