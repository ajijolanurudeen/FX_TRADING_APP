import { Repository, DataSource } from 'typeorm';
import { WalletBalance, Currency } from '../database/entities/wallet-balance.entity';
import { Transaction } from '../database/entities/transaction.entity';
import { FXRateService } from '../fxrate/fx-rate.service';
export declare class WalletService {
    private walletBalanceRepository;
    private transactionRepository;
    private dataSource;
    private fxRateService;
    constructor(walletBalanceRepository: Repository<WalletBalance>, transactionRepository: Repository<Transaction>, dataSource: DataSource, fxRateService: FXRateService);
    fundWallet(userId: string, currency: Currency, amount: number): Promise<Transaction>;
    convertCurrency(userId: string, fromCurrency: Currency, toCurrency: Currency, fromAmount: number): Promise<Transaction>;
    tradeCurrency(userId: string, fromCurrency: Currency, toCurrency: Currency, fromAmount: number): Promise<Transaction>;
    getWalletBalances(userId: string): Promise<WalletBalance[]>;
    getWalletBalance(userId: string, currency: Currency): Promise<WalletBalance>;
    hasSufficientBalance(userId: string, currency: Currency, amount: number): Promise<boolean>;
    private generateReference;
}
