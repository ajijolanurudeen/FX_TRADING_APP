import {
  Controller,
  Get,
  Query,
  Param,
  UseGuards,
  Request,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { TransactionService } from './transaction.service';
import { JwtAuthGuard } from '../auth/guards/jwt.auth.guard';
import { TransactionType, TransactionStatus } from '../database/entities/transaction.entity';
import { Currency } from '../database/entities/wallet-balance.entity';

@Controller('transactions')
@UseGuards(JwtAuthGuard)
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  /**
   * GET /transactions
   * Get user's transaction history with optional filters
   */
  @Get()
  async getTransactions(
    @Request() req,
    @Query('type') type?: TransactionType,
    @Query('status') status?: TransactionStatus,
    @Query('fromCurrency') fromCurrency?: Currency,
    @Query('toCurrency') toCurrency?: Currency,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number = 1,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number = 20,
  ) {
    const userId = req.user.userId;

    const result = await this.transactionService.getUserTransactions(
      {
        userId,
        type,
        status,
        fromCurrency,
        toCurrency,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
      },
      page,
      limit,
    );

    return {
      success: true,
      data: {
        transactions: result.transactions.map(t => ({
          id: t.id,
          type: t.type,
          fromCurrency: t.fromCurrency,
          toCurrency: t.toCurrency,
          fromAmount: t.fromAmount ? Number(t.fromAmount) : null,
          toAmount: t.toAmount ? Number(t.toAmount) : null,
          exchangeRate: t.exchangeRate ? Number(t.exchangeRate) : null,
          status: t.status,
          reference: t.reference,
          createdAt: t.createdAt,
        })),
        pagination: {
          total: result.total,
          page: result.page,
          limit,
          totalPages: result.totalPages,
        },
      },
    };
  }

  /**
   * GET /transactions/stats
   * Get transaction statistics
   */
  @Get('stats')
  async getTransactionStats(@Request() req) {
    const userId = req.user.userId;
    const stats = await this.transactionService.getUserTransactionStats(userId);

    return {
      success: true,
      data: stats,
    };
  }

  /**
   * GET /transactions/:id
   * Get specific transaction by ID
   */
  @Get(':id')
  async getTransactionById(@Request() req, @Param('id') id: string) {
    const transaction = await this.transactionService.getTransactionById(id);

    if (!transaction || transaction.userId !== req.user.userId) {
      return {
        success: false,
        message: 'Transaction not found',
      };
    }

    return {
      success: true,
      data: {
        id: transaction.id,
        type: transaction.type,
        fromCurrency: transaction.fromCurrency,
        toCurrency: transaction.toCurrency,
        fromAmount: transaction.fromAmount ? Number(transaction.fromAmount) : null,
        toAmount: transaction.toAmount ? Number(transaction.toAmount) : null,
        exchangeRate: transaction.exchangeRate ? Number(transaction.exchangeRate) : null,
        status: transaction.status,
        reference: transaction.reference,
        metadata: transaction.metadata,
        createdAt: transaction.createdAt,
        updatedAt: transaction.updatedAt,
      },
    };
  }
}
