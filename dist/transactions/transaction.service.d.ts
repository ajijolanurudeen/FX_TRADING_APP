import { Repository } from 'typeorm';
import { Transaction, TransactionType, TransactionStatus } from '../database/entities/transaction.entity';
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
export declare class TransactionService {
    private transactionRepository;
    constructor(transactionRepository: Repository<Transaction>);
    getTransactionById(id: string): Promise<Transaction>;
    getTransactionByReference(reference: string): Promise<Transaction>;
    getUserTransactions(filter: TransactionFilter, page?: number, limit?: number): Promise<{
        transactions: Transaction[];
        total: number;
        page: number;
        totalPages: number;
    }>;
    getUserTransactionStats(userId: string): Promise<any[]>;
}
