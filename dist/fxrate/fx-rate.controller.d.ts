import { FXRateService } from './fx-rate.service';
import { Currency } from '../database/entities/wallet-balance.entity';
export declare class FXRateController {
    private readonly fxRateService;
    constructor(fxRateService: FXRateService);
    getRate(base?: Currency, target?: Currency): Promise<{
        success: boolean;
        data: any;
    }>;
}
