import { Controller, Get, Query } from '@nestjs/common';
import { FXRateService } from './fx-rate.service';
import { Currency } from '../database/entities/wallet-balance.entity';

@Controller('fx')
export class FXRateController {
  constructor(private readonly fxRateService: FXRateService) {}

  /**
   
   * Get exchange rate for a specific currency pair
   */
  @Get('rates')
  async getRate(
    @Query('base') base: Currency = Currency.NGN,
    @Query('target') target?: Currency,
  ) {
    if (target) {
      // Get specific rate
      const rate = await this.fxRateService.getExchangeRate(base, target);
      
      return {
        success: true,
        data: {
          baseCurrency: base,
          targetCurrency: target,
          rate,
          timestamp: new Date(),
        },
      };
    } else {
      // Get all rates for base currency
      const rates = await this.fxRateService.getAllRates(base);
      
      return {
        success: true,
        data: rates,
      };
    }
  }
}