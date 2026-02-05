import { TransactionService } from './transaction.service';
import { TransactionType, TransactionStatus } from '../database/entities/transaction.entity';
import { Currency } from '../database/entities/wallet-balance.entity';
export declare class TransactionController {
    private readonly transactionService;
    constructor(transactionService: TransactionService);
    getTransactions(req: any, type?: TransactionType, status?: TransactionStatus, fromCurrency?: Currency, toCurrency?: Currency, startDate?: string, endDate?: string, page?: number, limit?: number): Promise<{
        success: boolean;
        data: {
            transactions: {
                id: string;
                type: TransactionType;
                fromCurrency: Currency;
                toCurrency: Currency;
                fromAmount: number;
                toAmount: number;
                exchangeRate: number;
                status: TransactionStatus;
                reference: string;
                createdAt: Date;
            }[];
            pagination: {
                total: number;
                page: number;
                limit: number;
                totalPages: number;
            };
        };
    }>;
    getTransactionStats(req: any): Promise<{
        success: boolean;
        data: any[];
    }>;
    getTransactionById(req: any, id: string): Promise<{
        success: boolean;
        message: string;
        data?: undefined;
    } | {
        success: boolean;
        data: {
            id: string;
            type: TransactionType;
            fromCurrency: Currency;
            toCurrency: Currency;
            fromAmount: number;
            toAmount: number;
            exchangeRate: number;
            status: TransactionStatus;
            reference: string;
            metadata: Record<string, any>;
            createdAt: Date;
            updatedAt: Date;
        };
        message?: undefined;
    }>;
}
