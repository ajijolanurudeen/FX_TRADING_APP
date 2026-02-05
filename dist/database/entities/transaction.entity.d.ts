import { User } from './user.entity';
import { Currency } from './wallet-balance.entity';
export declare enum TransactionType {
    DEPOSIT = "DEPOSIT",
    CONVERSION = "CONVERSION",
    TRADE = "TRADE",
    WITHDRAWAL = "WITHDRAWAL"
}
export declare enum TransactionStatus {
    PENDING = "PENDING",
    COMPLETED = "COMPLETED",
    FAILED = "FAILED",
    REVERSED = "REVERSED"
}
export declare class Transaction {
    id: string;
    userId: string;
    type: TransactionType;
    fromCurrency: Currency | null;
    toCurrency: Currency | null;
    fromAmount: number | null;
    toAmount: number | null;
    exchangeRate: number | null;
    status: TransactionStatus;
    reference: string;
    metadata: Record<string, any> | null;
    createdAt: Date;
    updatedAt: Date;
    user: User;
}
