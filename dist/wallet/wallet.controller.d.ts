import { WalletService } from './wallet.service';
import { FundWalletDto } from './dto/fund-wallet.dto';
import { ConvertCurrencyDto } from './dto/convert-currency.dto';
import { TradeCurrencyDto } from './dto/trade-currency.dto';
import { Currency } from '../database/entities/wallet-balance.entity';
export declare class WalletController {
    private readonly walletService;
    constructor(walletService: WalletService);
    getWalletBalances(req: any): Promise<{
        success: boolean;
        data: {
            userId: any;
            balances: {
                currency: Currency;
                balance: number;
                updatedAt: Date;
            }[];
        };
    }>;
    fundWallet(req: any, fundWalletDto: FundWalletDto): Promise<{
        success: boolean;
        message: string;
        data: {
            transactionId: string;
            reference: string;
            currency: Currency;
            amount: number;
            status: import("../database/entities/transaction.entity").TransactionStatus;
            createdAt: Date;
        };
    }>;
    convertCurrency(req: any, convertCurrencyDto: ConvertCurrencyDto): Promise<{
        success: boolean;
        message: string;
        data: {
            transactionId: string;
            reference: string;
            fromCurrency: Currency;
            toCurrency: Currency;
            fromAmount: number;
            toAmount: number;
            exchangeRate: number;
            status: import("../database/entities/transaction.entity").TransactionStatus;
            createdAt: Date;
        };
    }>;
    tradeCurrency(req: any, tradeCurrencyDto: TradeCurrencyDto): Promise<{
        success: boolean;
        message: string;
        data: {
            transactionId: string;
            reference: string;
            fromCurrency: Currency;
            toCurrency: Currency;
            fromAmount: number;
            toAmount: number;
            exchangeRate: number;
            status: import("../database/entities/transaction.entity").TransactionStatus;
            createdAt: Date;
        };
    }>;
}
