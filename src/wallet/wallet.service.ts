

import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { WalletBalance, Currency } from '../database/entities/wallet-balance.entity';
import { Transaction, TransactionType, TransactionStatus } from '../database/entities/transaction.entity';
import { FXRateService } from '../fxrate/fx-rate.service';

@Injectable()
export class WalletService {
  constructor(
    @InjectRepository(WalletBalance)
    private walletBalanceRepository: Repository<WalletBalance>,
    @InjectRepository(Transaction)
    private transactionRepository: Repository<Transaction>,
    private dataSource: DataSource,
    private fxRateService: FXRateService,
  ) {}


  async fundWallet(
    userId: string,
    currency: Currency,
    amount: number,
  ): Promise<Transaction> {
    // Input validation
    if (amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }

    // Create a query runner for transaction management
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Generate unique reference
      const reference = this.generateReference('DEPOSIT');

      // 2. Create transaction record (PENDING state)
      const transaction = queryRunner.manager.create(Transaction, {
        userId,
        type: TransactionType.DEPOSIT,
        toCurrency: currency,
        toAmount: amount,
        status: TransactionStatus.PENDING,
        reference,
        metadata: { 
          source: 'wallet_funding',
          timestamp: new Date().toISOString(),
        },
      });
      await queryRunner.manager.save(transaction);

      // 3. Get or create wallet balance with PESSIMISTIC WRITE LOCK
      // This prevents other transactions from reading/writing this row
      let walletBalance = await queryRunner.manager.findOne(WalletBalance, {
        where: { userId, currency },
        lock: { mode: 'pessimistic_write' },
      });

      if (!walletBalance) {
        // Create new wallet if doesn't exist
        walletBalance = queryRunner.manager.create(WalletBalance, {
          userId,
          currency,
          balance: 0,
        });
      }

      // 4. Update balance (converting to Number to handle Decimal type)
      walletBalance.balance = Number(walletBalance.balance) + Number(amount);
      await queryRunner.manager.save(walletBalance);

      // 5. Mark transaction as COMPLETED
      transaction.status = TransactionStatus.COMPLETED;
      await queryRunner.manager.save(transaction);

      // 6. Commit the transaction
      await queryRunner.commitTransaction();
      
      return transaction;
    } catch (error) {
      // Rollback on any error
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      // Always release the query runner
      await queryRunner.release();
    }
  }

  async convertCurrency(
    userId: string,
    fromCurrency: Currency,
    toCurrency: Currency,
    fromAmount: number,
  ): Promise<Transaction> {
    // Input validation
    if (fromAmount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }

    if (fromCurrency === toCurrency) {
      throw new BadRequestException('Cannot convert to same currency');
    }

    // Get exchange rate
    const exchangeRate = await this.fxRateService.getExchangeRate(
      fromCurrency,
      toCurrency,
    );

    // Calculate destination amount
    const toAmount = Number(fromAmount) * Number(exchangeRate);

    // Start atomic transaction
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const reference = this.generateReference('CONVERSION');

      // 1. Create transaction record
      const transaction = queryRunner.manager.create(Transaction, {
        userId,
        type: TransactionType.CONVERSION,
        fromCurrency,
        toCurrency,
        fromAmount,
        toAmount,
        exchangeRate,
        status: TransactionStatus.PENDING,
        reference,
        metadata: {
          rate_source: 'fx_api',
          conversion_time: new Date().toISOString(),
        },
      });
      await queryRunner.manager.save(transaction);

      // 2. Lock and get SOURCE wallet (where we're taking money from)
      const sourceWallet = await queryRunner.manager.findOne(WalletBalance, {
        where: { userId, currency: fromCurrency },
        lock: { mode: 'pessimistic_write' },
      });

      // Validate source wallet exists and has sufficient balance
      if (!sourceWallet) {
        throw new BadRequestException(`No ${fromCurrency} wallet found`);
      }

      if (Number(sourceWallet.balance) < Number(fromAmount)) {
        throw new BadRequestException(
          `Insufficient ${fromCurrency} balance. Available: ${sourceWallet.balance}, Required: ${fromAmount}`,
        );
      }

      // 3. Lock and get DESTINATION wallet (where we're adding money)
      let destWallet = await queryRunner.manager.findOne(WalletBalance, {
        where: { userId, currency: toCurrency },
        lock: { mode: 'pessimistic_write' },
      });

      // Create destination wallet if it doesn't exist
      if (!destWallet) {
        destWallet = queryRunner.manager.create(WalletBalance, {
          userId,
          currency: toCurrency,
          balance: 0,
        });
      }

      // 4. Perform the conversion (debit source, credit destination)
      sourceWallet.balance = Number(sourceWallet.balance) - Number(fromAmount);
      destWallet.balance = Number(destWallet.balance) + Number(toAmount);

      // Save both wallets
      await queryRunner.manager.save([sourceWallet, destWallet]);

      // 5. Mark transaction as completed
      transaction.status = TransactionStatus.COMPLETED;
      await queryRunner.manager.save(transaction);

      // 6. Commit
      await queryRunner.commitTransaction();
      
      return transaction;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * PATTERN 3: Trade Between Currencies
   * (Similar to conversion but may have different business logic)
   */
  async tradeCurrency(
    userId: string,
    fromCurrency: Currency,
    toCurrency: Currency,
    fromAmount: number,
  ): Promise<Transaction> {
    if (fromAmount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }

    const exchangeRate = await this.fxRateService.getExchangeRate(
      fromCurrency,
      toCurrency,
    );

    const toAmount = Number(fromAmount) * Number(exchangeRate);

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const reference = this.generateReference('TRADE');

      const transaction = queryRunner.manager.create(Transaction, {
        userId,
        type: TransactionType.TRADE,
        fromCurrency,
        toCurrency,
        fromAmount,
        toAmount,
        exchangeRate,
        status: TransactionStatus.PENDING,
        reference,
        metadata: {
          trade_type: 'spot',
          execution_time: new Date().toISOString(),
        },
      });
      await queryRunner.manager.save(transaction);

      // Lock source wallet
      const sourceWallet = await queryRunner.manager.findOne(WalletBalance, {
        where: { userId, currency: fromCurrency },
        lock: { mode: 'pessimistic_write' },
      });

      if (!sourceWallet || Number(sourceWallet.balance) < Number(fromAmount)) {
        throw new BadRequestException('Insufficient balance for trade');
      }

      // Lock destination wallet
      let destWallet = await queryRunner.manager.findOne(WalletBalance, {
        where: { userId, currency: toCurrency },
        lock: { mode: 'pessimistic_write' },
      });

      if (!destWallet) {
        destWallet = queryRunner.manager.create(WalletBalance, {
          userId,
          currency: toCurrency,
          balance: 0,
        });
      }

      // Execute trade
      sourceWallet.balance = Number(sourceWallet.balance) - Number(fromAmount);
      destWallet.balance = Number(destWallet.balance) + Number(toAmount);

      await queryRunner.manager.save([sourceWallet, destWallet]);

      transaction.status = TransactionStatus.COMPLETED;
      await queryRunner.manager.save(transaction);

      await queryRunner.commitTransaction();
      return transaction;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Get all wallet balances for a user
   */
  async getWalletBalances(userId: string): Promise<WalletBalance[]> {
    return this.walletBalanceRepository.find({
      where: { userId },
      order: { currency: 'ASC' },
    });
  }

  /**
   * Get wallet balance for specific currency
   */
  async getWalletBalance(
    userId: string,
    currency: Currency,
  ): Promise<WalletBalance> {
    const wallet = await this.walletBalanceRepository.findOne({
      where: { userId, currency },
    });

    if (!wallet) {
      throw new NotFoundException(`Wallet not found for ${currency}`);
    }

    return wallet;
  }

  /**
   * Check if user has sufficient balance
   */
  async hasSufficientBalance(
    userId: string,
    currency: Currency,
    amount: number,
  ): Promise<boolean> {
    const wallet = await this.walletBalanceRepository.findOne({
      where: { userId, currency },
    });

    if (!wallet) {
      return false;
    }

    return Number(wallet.balance) >= Number(amount);
  }

  /**
   * Generate unique transaction reference
   * Format: TYPE-TIMESTAMP-RANDOM
   */
  private generateReference(type: string): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
    return `${type}-${timestamp}-${random}`;
  }
}