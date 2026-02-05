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
exports.WalletService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const wallet_balance_entity_1 = require("../database/entities/wallet-balance.entity");
const transaction_entity_1 = require("../database/entities/transaction.entity");
const fx_rate_service_1 = require("../fxrate/fx-rate.service");
let WalletService = class WalletService {
    constructor(walletBalanceRepository, transactionRepository, dataSource, fxRateService) {
        this.walletBalanceRepository = walletBalanceRepository;
        this.transactionRepository = transactionRepository;
        this.dataSource = dataSource;
        this.fxRateService = fxRateService;
    }
    async fundWallet(userId, currency, amount) {
        if (amount <= 0) {
            throw new common_1.BadRequestException('Amount must be positive');
        }
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const reference = this.generateReference('DEPOSIT');
            const transaction = queryRunner.manager.create(transaction_entity_1.Transaction, {
                userId,
                type: transaction_entity_1.TransactionType.DEPOSIT,
                toCurrency: currency,
                toAmount: amount,
                status: transaction_entity_1.TransactionStatus.PENDING,
                reference,
                metadata: {
                    source: 'wallet_funding',
                    timestamp: new Date().toISOString(),
                },
            });
            await queryRunner.manager.save(transaction);
            let walletBalance = await queryRunner.manager.findOne(wallet_balance_entity_1.WalletBalance, {
                where: { userId, currency },
                lock: { mode: 'pessimistic_write' },
            });
            if (!walletBalance) {
                walletBalance = queryRunner.manager.create(wallet_balance_entity_1.WalletBalance, {
                    userId,
                    currency,
                    balance: 0,
                });
            }
            walletBalance.balance = Number(walletBalance.balance) + Number(amount);
            await queryRunner.manager.save(walletBalance);
            transaction.status = transaction_entity_1.TransactionStatus.COMPLETED;
            await queryRunner.manager.save(transaction);
            await queryRunner.commitTransaction();
            return transaction;
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
    async convertCurrency(userId, fromCurrency, toCurrency, fromAmount) {
        if (fromAmount <= 0) {
            throw new common_1.BadRequestException('Amount must be positive');
        }
        if (fromCurrency === toCurrency) {
            throw new common_1.BadRequestException('Cannot convert to same currency');
        }
        const exchangeRate = await this.fxRateService.getExchangeRate(fromCurrency, toCurrency);
        const toAmount = Number(fromAmount) * Number(exchangeRate);
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const reference = this.generateReference('CONVERSION');
            const transaction = queryRunner.manager.create(transaction_entity_1.Transaction, {
                userId,
                type: transaction_entity_1.TransactionType.CONVERSION,
                fromCurrency,
                toCurrency,
                fromAmount,
                toAmount,
                exchangeRate,
                status: transaction_entity_1.TransactionStatus.PENDING,
                reference,
                metadata: {
                    rate_source: 'fx_api',
                    conversion_time: new Date().toISOString(),
                },
            });
            await queryRunner.manager.save(transaction);
            const sourceWallet = await queryRunner.manager.findOne(wallet_balance_entity_1.WalletBalance, {
                where: { userId, currency: fromCurrency },
                lock: { mode: 'pessimistic_write' },
            });
            if (!sourceWallet) {
                throw new common_1.BadRequestException(`No ${fromCurrency} wallet found`);
            }
            if (Number(sourceWallet.balance) < Number(fromAmount)) {
                throw new common_1.BadRequestException(`Insufficient ${fromCurrency} balance. Available: ${sourceWallet.balance}, Required: ${fromAmount}`);
            }
            let destWallet = await queryRunner.manager.findOne(wallet_balance_entity_1.WalletBalance, {
                where: { userId, currency: toCurrency },
                lock: { mode: 'pessimistic_write' },
            });
            if (!destWallet) {
                destWallet = queryRunner.manager.create(wallet_balance_entity_1.WalletBalance, {
                    userId,
                    currency: toCurrency,
                    balance: 0,
                });
            }
            sourceWallet.balance = Number(sourceWallet.balance) - Number(fromAmount);
            destWallet.balance = Number(destWallet.balance) + Number(toAmount);
            await queryRunner.manager.save([sourceWallet, destWallet]);
            transaction.status = transaction_entity_1.TransactionStatus.COMPLETED;
            await queryRunner.manager.save(transaction);
            await queryRunner.commitTransaction();
            return transaction;
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
    async tradeCurrency(userId, fromCurrency, toCurrency, fromAmount) {
        if (fromAmount <= 0) {
            throw new common_1.BadRequestException('Amount must be positive');
        }
        const exchangeRate = await this.fxRateService.getExchangeRate(fromCurrency, toCurrency);
        const toAmount = Number(fromAmount) * Number(exchangeRate);
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const reference = this.generateReference('TRADE');
            const transaction = queryRunner.manager.create(transaction_entity_1.Transaction, {
                userId,
                type: transaction_entity_1.TransactionType.TRADE,
                fromCurrency,
                toCurrency,
                fromAmount,
                toAmount,
                exchangeRate,
                status: transaction_entity_1.TransactionStatus.PENDING,
                reference,
                metadata: {
                    trade_type: 'spot',
                    execution_time: new Date().toISOString(),
                },
            });
            await queryRunner.manager.save(transaction);
            const sourceWallet = await queryRunner.manager.findOne(wallet_balance_entity_1.WalletBalance, {
                where: { userId, currency: fromCurrency },
                lock: { mode: 'pessimistic_write' },
            });
            if (!sourceWallet || Number(sourceWallet.balance) < Number(fromAmount)) {
                throw new common_1.BadRequestException('Insufficient balance for trade');
            }
            let destWallet = await queryRunner.manager.findOne(wallet_balance_entity_1.WalletBalance, {
                where: { userId, currency: toCurrency },
                lock: { mode: 'pessimistic_write' },
            });
            if (!destWallet) {
                destWallet = queryRunner.manager.create(wallet_balance_entity_1.WalletBalance, {
                    userId,
                    currency: toCurrency,
                    balance: 0,
                });
            }
            sourceWallet.balance = Number(sourceWallet.balance) - Number(fromAmount);
            destWallet.balance = Number(destWallet.balance) + Number(toAmount);
            await queryRunner.manager.save([sourceWallet, destWallet]);
            transaction.status = transaction_entity_1.TransactionStatus.COMPLETED;
            await queryRunner.manager.save(transaction);
            await queryRunner.commitTransaction();
            return transaction;
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
    async getWalletBalances(userId) {
        return this.walletBalanceRepository.find({
            where: { userId },
            order: { currency: 'ASC' },
        });
    }
    async getWalletBalance(userId, currency) {
        const wallet = await this.walletBalanceRepository.findOne({
            where: { userId, currency },
        });
        if (!wallet) {
            throw new common_1.NotFoundException(`Wallet not found for ${currency}`);
        }
        return wallet;
    }
    async hasSufficientBalance(userId, currency, amount) {
        const wallet = await this.walletBalanceRepository.findOne({
            where: { userId, currency },
        });
        if (!wallet) {
            return false;
        }
        return Number(wallet.balance) >= Number(amount);
    }
    generateReference(type) {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
        return `${type}-${timestamp}-${random}`;
    }
};
exports.WalletService = WalletService;
exports.WalletService = WalletService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(wallet_balance_entity_1.WalletBalance)),
    __param(1, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource,
        fx_rate_service_1.FXRateService])
], WalletService);
//# sourceMappingURL=wallet.service.js.map