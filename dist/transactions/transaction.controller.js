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
exports.TransactionController = void 0;
const common_1 = require("@nestjs/common");
const transaction_service_1 = require("./transaction.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt.auth.guard");
const transaction_entity_1 = require("../database/entities/transaction.entity");
const wallet_balance_entity_1 = require("../database/entities/wallet-balance.entity");
let TransactionController = class TransactionController {
    constructor(transactionService) {
        this.transactionService = transactionService;
    }
    async getTransactions(req, type, status, fromCurrency, toCurrency, startDate, endDate, page = 1, limit = 20) {
        const userId = req.user.userId;
        const result = await this.transactionService.getUserTransactions({
            userId,
            type,
            status,
            fromCurrency,
            toCurrency,
            startDate: startDate ? new Date(startDate) : undefined,
            endDate: endDate ? new Date(endDate) : undefined,
        }, page, limit);
        return {
            success: true,
            data: {
                transactions: result.transactions.map(t => ({
                    id: t.id,
                    type: t.type,
                    fromCurrency: t.fromCurrency,
                    toCurrency: t.toCurrency,
                    fromAmount: t.fromAmount ? Number(t.fromAmount) : null,
                    toAmount: t.toAmount ? Number(t.toAmount) : null,
                    exchangeRate: t.exchangeRate ? Number(t.exchangeRate) : null,
                    status: t.status,
                    reference: t.reference,
                    createdAt: t.createdAt,
                })),
                pagination: {
                    total: result.total,
                    page: result.page,
                    limit,
                    totalPages: result.totalPages,
                },
            },
        };
    }
    async getTransactionStats(req) {
        const userId = req.user.userId;
        const stats = await this.transactionService.getUserTransactionStats(userId);
        return {
            success: true,
            data: stats,
        };
    }
    async getTransactionById(req, id) {
        const transaction = await this.transactionService.getTransactionById(id);
        if (!transaction || transaction.userId !== req.user.userId) {
            return {
                success: false,
                message: 'Transaction not found',
            };
        }
        return {
            success: true,
            data: {
                id: transaction.id,
                type: transaction.type,
                fromCurrency: transaction.fromCurrency,
                toCurrency: transaction.toCurrency,
                fromAmount: transaction.fromAmount ? Number(transaction.fromAmount) : null,
                toAmount: transaction.toAmount ? Number(transaction.toAmount) : null,
                exchangeRate: transaction.exchangeRate ? Number(transaction.exchangeRate) : null,
                status: transaction.status,
                reference: transaction.reference,
                metadata: transaction.metadata,
                createdAt: transaction.createdAt,
                updatedAt: transaction.updatedAt,
            },
        };
    }
};
exports.TransactionController = TransactionController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('type')),
    __param(2, (0, common_1.Query)('status')),
    __param(3, (0, common_1.Query)('fromCurrency')),
    __param(4, (0, common_1.Query)('toCurrency')),
    __param(5, (0, common_1.Query)('startDate')),
    __param(6, (0, common_1.Query)('endDate')),
    __param(7, (0, common_1.Query)('page', new common_1.DefaultValuePipe(1), common_1.ParseIntPipe)),
    __param(8, (0, common_1.Query)('limit', new common_1.DefaultValuePipe(20), common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String, String, String, Number, Number]),
    __metadata("design:returntype", Promise)
], TransactionController.prototype, "getTransactions", null);
__decorate([
    (0, common_1.Get)('stats'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TransactionController.prototype, "getTransactionStats", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], TransactionController.prototype, "getTransactionById", null);
exports.TransactionController = TransactionController = __decorate([
    (0, common_1.Controller)('transactions'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [transaction_service_1.TransactionService])
], TransactionController);
//# sourceMappingURL=transaction.controller.js.map