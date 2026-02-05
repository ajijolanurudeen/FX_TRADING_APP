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
exports.TransactionService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const transaction_entity_1 = require("../database/entities/transaction.entity");
let TransactionService = class TransactionService {
    constructor(transactionRepository) {
        this.transactionRepository = transactionRepository;
    }
    async getTransactionById(id) {
        return this.transactionRepository.findOne({
            where: { id },
        });
    }
    async getTransactionByReference(reference) {
        return this.transactionRepository.findOne({
            where: { reference },
        });
    }
    async getUserTransactions(filter, page = 1, limit = 20) {
        const where = {
            userId: filter.userId,
        };
        if (filter.type) {
            where.type = filter.type;
        }
        if (filter.status) {
            where.status = filter.status;
        }
        if (filter.fromCurrency) {
            where.fromCurrency = filter.fromCurrency;
        }
        if (filter.toCurrency) {
            where.toCurrency = filter.toCurrency;
        }
        const queryBuilder = this.transactionRepository
            .createQueryBuilder('transaction')
            .where(where);
        if (filter.startDate) {
            queryBuilder.andWhere('transaction.created_at >= :startDate', {
                startDate: filter.startDate,
            });
        }
        if (filter.endDate) {
            queryBuilder.andWhere('transaction.created_at <= :endDate', {
                endDate: filter.endDate,
            });
        }
        const skip = (page - 1) * limit;
        queryBuilder.skip(skip).take(limit);
        queryBuilder.orderBy('transaction.created_at', 'DESC');
        const [transactions, total] = await queryBuilder.getManyAndCount();
        return {
            transactions,
            total,
            page,
            totalPages: Math.ceil(total / limit),
        };
    }
    async getUserTransactionStats(userId) {
        const stats = await this.transactionRepository
            .createQueryBuilder('transaction')
            .select('transaction.type', 'type')
            .addSelect('transaction.status', 'status')
            .addSelect('COUNT(*)', 'count')
            .addSelect('SUM(transaction.from_amount)', 'totalAmount')
            .where('transaction.user_id = :userId', { userId })
            .groupBy('transaction.type')
            .addGroupBy('transaction.status')
            .getRawMany();
        return stats;
    }
};
exports.TransactionService = TransactionService;
exports.TransactionService = TransactionService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], TransactionService);
//# sourceMappingURL=transaction.service.js.map