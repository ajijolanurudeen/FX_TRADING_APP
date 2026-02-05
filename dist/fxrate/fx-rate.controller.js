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
Object.defineProperty(exports, "__esModule", { value: true });
exports.FXRateController = void 0;
const common_1 = require("@nestjs/common");
const fx_rate_service_1 = require("./fx-rate.service");
const wallet_balance_entity_1 = require("../database/entities/wallet-balance.entity");
let FXRateController = class FXRateController {
    constructor(fxRateService) {
        this.fxRateService = fxRateService;
    }
    async getRate(base = wallet_balance_entity_1.Currency.NGN, target) {
        if (target) {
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
        }
        else {
            const rates = await this.fxRateService.getAllRates(base);
            return {
                success: true,
                data: rates,
            };
        }
    }
};
exports.FXRateController = FXRateController;
__decorate([
    (0, common_1.Get)('rates'),
    __param(0, (0, common_1.Query)('base')),
    __param(1, (0, common_1.Query)('target')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], FXRateController.prototype, "getRate", null);
exports.FXRateController = FXRateController = __decorate([
    (0, common_1.Controller)('fx'),
    __metadata("design:paramtypes", [fx_rate_service_1.FXRateService])
], FXRateController);
//# sourceMappingURL=fx-rate.controller.js.map