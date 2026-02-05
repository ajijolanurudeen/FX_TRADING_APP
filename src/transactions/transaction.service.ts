
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere } from 'typeorm';
import {
  Transaction,
  TransactionType,
  TransactionStatus,
} from '../database/entities/transaction.entity';
import { Currency } from '../database/entities/wallet-balance.entity';

export interface TransactionFilter {
  userId: string;
  type?: TransactionType;
  status?: TransactionStatus;
  fromCurrency?: Currency;
  toCurrency?: Currency;
  startDate?: Date;
  endDate?: Date;
}

@Injectable()
export class TransactionService {
  constructor(
    @InjectRepository(Transaction)
    private transactionRepository: Repository<Transaction>,
  ) {}

  /**
   * Get transaction by ID
   */
  async getTransactionById(id: string): Promise<Transaction> {
    return this.transactionRepository.findOne({
      where: { id },
    });
  }

  /**
   * Get transaction by reference
   */
  async getTransactionByReference(reference: string): Promise<Transaction> {
    return this.transactionRepository.findOne({
      where: { reference },
    });
  }

  /**
   * Get user transaction history with filters
   */
  async getUserTransactions(
    filter: TransactionFilter,
    page: number = 1,
    limit: number = 20,
  ): Promise<{ transactions: Transaction[]; total: number; page: number; totalPages: number }> {
    const where: FindOptionsWhere<Transaction> = {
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

    // Date range filter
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

    // Pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    // Order by most recent first
    queryBuilder.orderBy('transaction.created_at', 'DESC');

    const [transactions, total] = await queryBuilder.getManyAndCount();

    return {
      transactions,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get transaction statistics for a user
   */
  async getUserTransactionStats(userId: string) {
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
}
