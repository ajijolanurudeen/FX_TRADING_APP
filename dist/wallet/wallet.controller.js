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
exports.WalletController = void 0;
const common_1 = require("@nestjs/common");
const wallet_service_1 = require("./wallet.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt.auth.guard");
const fund_wallet_dto_1 = require("./dto/fund-wallet.dto");
const convert_currency_dto_1 = require("./dto/convert-currency.dto");
const trade_currency_dto_1 = require("./dto/trade-currency.dto");
let WalletController = class WalletController {
    constructor(walletService) {
        this.walletService = walletService;
    }
    async getWalletBalances(req) {
        const userId = req.user.userId;
        const balances = await this.walletService.getWalletBalances(userId);
        return {
            success: true,
            data: {
                userId,
                balances: balances.map(balance => ({
                    currency: balance.currency,
                    balance: Number(balance.balance),
                    updatedAt: balance.updatedAt,
                })),
            },
        };
    }
    async fundWallet(req, fundWalletDto) {
        const userId = req.user.userId;
        const transaction = await this.walletService.fundWallet(userId, fundWalletDto.currency, fundWalletDto.amount);
        return {
            success: true,
            message: 'Wallet funded successfully',
            data: {
                transactionId: transaction.id,
                reference: transaction.reference,
                currency: transaction.toCurrency,
                amount: Number(transaction.toAmount),
                status: transaction.status,
                createdAt: transaction.createdAt,
            },
        };
    }
    async convertCurrency(req, convertCurrencyDto) {
        const userId = req.user.userId;
        const transaction = await this.walletService.convertCurrency(userId, convertCurrencyDto.fromCurrency, convertCurrencyDto.toCurrency, convertCurrencyDto.amount);
        return {
            success: true,
            message: 'Currency converted successfully',
            data: {
                transactionId: transaction.id,
                reference: transaction.reference,
                fromCurrency: transaction.fromCurrency,
                toCurrency: transaction.toCurrency,
                fromAmount: Number(transaction.fromAmount),
                toAmount: Number(transaction.toAmount),
                exchangeRate: Number(transaction.exchangeRate),
                status: transaction.status,
                createdAt: transaction.createdAt,
            },
        };
    }
    async tradeCurrency(req, tradeCurrencyDto) {
        const userId = req.user.userId;
        const transaction = await this.walletService.tradeCurrency(userId, tradeCurrencyDto.fromCurrency, tradeCurrencyDto.toCurrency, tradeCurrencyDto.amount);
        return {
            success: true,
            message: 'Trade executed successfully',
            data: {
                transactionId: transaction.id,
                reference: transaction.reference,
                fromCurrency: transaction.fromCurrency,
                toCurrency: transaction.toCurrency,
                fromAmount: Number(transaction.fromAmount),
                toAmount: Number(transaction.toAmount),
                exchangeRate: Number(transaction.exchangeRate),
                status: transaction.status,
                createdAt: transaction.createdAt,
            },
        };
    }
};
exports.WalletController = WalletController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WalletController.prototype, "getWalletBalances", null);
__decorate([
    (0, common_1.Post)('fund'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, fund_wallet_dto_1.FundWalletDto]),
    __metadata("design:returntype", Promise)
], WalletController.prototype, "fundWallet", null);
__decorate([
    (0, common_1.Post)('convert'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, convert_currency_dto_1.ConvertCurrencyDto]),
    __metadata("design:returntype", Promise)
], WalletController.prototype, "convertCurrency", null);
__decorate([
    (0, common_1.Post)('trade'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, trade_currency_dto_1.TradeCurrencyDto]),
    __metadata("design:returntype", Promise)
], WalletController.prototype, "tradeCurrency", null);
exports.WalletController = WalletController = __decorate([
    (0, common_1.Controller)('wallet'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [wallet_service_1.WalletService])
], WalletController);
//# sourceMappingURL=wallet.controller.js.map