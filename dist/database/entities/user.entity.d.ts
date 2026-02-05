import { WalletBalance } from './wallet-balance.entity';
import { Transaction } from './transaction.entity';
export declare class User {
    id: string;
    email: string;
    passwordHash: string;
    isVerified: boolean;
    otpCode: string | null;
    otpExpiresAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    walletBalances: WalletBalance[];
    transactions: Transaction[];
}
