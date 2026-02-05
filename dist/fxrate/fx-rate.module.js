"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FXRateModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const axios_1 = require("@nestjs/axios");
const fx_rate_controller_1 = require("./fx-rate.controller");
const fx_rate_service_1 = require("./fx-rate.service");
const fx_rate_cache_entity_1 = require("../database/entities/fx-rate-cache.entity");
let FXRateModule = class FXRateModule {
};
exports.FXRateModule = FXRateModule;
exports.FXRateModule = FXRateModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([fx_rate_cache_entity_1.FXRateCache]),
            axios_1.HttpModule.register({
                timeout: 5000,
                maxRedirects: 5,
            }),
        ],
        controllers: [fx_rate_controller_1.FXRateController],
        providers: [fx_rate_service_1.FXRateService],
        exports: [fx_rate_service_1.FXRateService],
    })
], FXRateModule);
//# sourceMappingURL=fx-rate.module.js.map