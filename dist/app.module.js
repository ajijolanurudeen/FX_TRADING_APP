"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const config_1 = require("@nestjs/config");
const schedule_1 = require("@nestjs/schedule");
const auth_module_1 = require("./auth/auth.module");
const wallet_module_1 = require("./wallet/wallet.module");
const fx_rate_module_1 = require("./fxrate/fx-rate.module");
const transaction_module_1 = require("./transactions/transaction.module");
const email_module_1 = require("./email/email.module");
const user_entity_1 = require("./database/entities/user.entity");
const wallet_balance_entity_1 = require("./database/entities/wallet-balance.entity");
const transaction_entity_1 = require("./database/entities/transaction.entity");
const fx_rate_cache_entity_1 = require("./database/entities/fx-rate-cache.entity");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
            }),
            schedule_1.ScheduleModule.forRoot(),
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_1.ConfigModule],
                useFactory: (configService) => ({
                    type: 'postgres',
                    host: configService.get('DB_HOST', 'localhost'),
                    port: configService.get('DB_PORT', 5432),
                    username: configService.get('DB_USERNAME', 'fx_user'),
                    password: configService.get('DB_PASSWORD'),
                    database: configService.get('DB_DATABASE', 'fx_trading_db'),
                    entities: [user_entity_1.User, wallet_balance_entity_1.WalletBalance, transaction_entity_1.Transaction, fx_rate_cache_entity_1.FXRateCache],
                    synchronize: false,
                    logging: configService.get('NODE_ENV') === 'development',
                    ssl: configService.get('DB_SSL') === 'true' ? { rejectUnauthorized: false } : false,
                }),
                inject: [config_1.ConfigService],
            }),
            auth_module_1.AuthModule,
            wallet_module_1.WalletModule,
            fx_rate_module_1.FXRateModule,
            transaction_module_1.TransactionModule,
            email_module_1.EmailModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map