import { User } from './user.entity';
export declare enum Currency {
    NGN = "NGN",
    USD = "USD",
    EUR = "EUR",
    GBP = "GBP",
    JPY = "JPY",
    CAD = "CAD"
}
export declare class WalletBalance {
    id: string;
    userId: string;
    currency: Currency;
    balance: number;
    createdAt: Date;
    updatedAt: Date;
    user: User;
}
