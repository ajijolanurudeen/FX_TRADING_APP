import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { WalletService } from './wallet.service';
import { JwtAuthGuard } from '../auth/guards/jwt.auth.guard';
import { FundWalletDto } from './dto/fund-wallet.dto';
import { ConvertCurrencyDto } from './dto/convert-currency.dto';
import { TradeCurrencyDto } from './dto/trade-currency.dto';
import { Currency } from '../database/entities/wallet-balance.entity';

@Controller('wallet')
@UseGuards(JwtAuthGuard) // All routes require authentication
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  /**
   * GET /wallet
   * Get all wallet balances for authenticated user
   */
  @Get()
  async getWalletBalances(@Request() req) {
    const userId = req.user.userId;
    const balances = await this.walletService.getWalletBalances(userId);
    
    return {
      success: true,
      data: {
        userId,
        balances: balances.map(balance => ({
          currency: balance.currency,
          balance: Number(balance.balance),
          updatedAt: balance.updatedAt,
        })),
      },
    };
  }

  /**
   * POST /wallet/fund
   * Fund user wallet with specified currency
   */
  @Post('fund')
  @HttpCode(HttpStatus.OK)
  async fundWallet(@Request() req, @Body() fundWalletDto: FundWalletDto) {
    const userId = req.user.userId;
    
    const transaction = await this.walletService.fundWallet(
      userId,
      fundWalletDto.currency,
      fundWalletDto.amount,
    );

    return {
      success: true,
      message: 'Wallet funded successfully',
      data: {
        transactionId: transaction.id,
        reference: transaction.reference,
        currency: transaction.toCurrency,
        amount: Number(transaction.toAmount),
        status: transaction.status,
        createdAt: transaction.createdAt,
      },
    };
  }

  /**
   * POST /wallet/convert
   * Convert from one currency to another
   */
  @Post('convert')
  @HttpCode(HttpStatus.OK)
  async convertCurrency(
    @Request() req,
    @Body() convertCurrencyDto: ConvertCurrencyDto,
  ) {
    const userId = req.user.userId;

    const transaction = await this.walletService.convertCurrency(
      userId,
      convertCurrencyDto.fromCurrency,
      convertCurrencyDto.toCurrency,
      convertCurrencyDto.amount,
    );

    return {
      success: true,
      message: 'Currency converted successfully',
      data: {
        transactionId: transaction.id,
        reference: transaction.reference,
        fromCurrency: transaction.fromCurrency,
        toCurrency: transaction.toCurrency,
        fromAmount: Number(transaction.fromAmount),
        toAmount: Number(transaction.toAmount),
        exchangeRate: Number(transaction.exchangeRate),
        status: transaction.status,
        createdAt: transaction.createdAt,
      },
    };
  }

  /**
   * POST /wallet/trade
   * Trade one currency for another
   */
  @Post('trade')
  @HttpCode(HttpStatus.OK)
  async tradeCurrency(
    @Request() req,
    @Body() tradeCurrencyDto: TradeCurrencyDto,
  ) {
    const userId = req.user.userId;

    const transaction = await this.walletService.tradeCurrency(
      userId,
      tradeCurrencyDto.fromCurrency,
      tradeCurrencyDto.toCurrency,
      tradeCurrencyDto.amount,
    );

    return {
      success: true,
      message: 'Trade executed successfully',
      data: {
        transactionId: transaction.id,
        reference: transaction.reference,
        fromCurrency: transaction.fromCurrency,
        toCurrency: transaction.toCurrency,
        fromAmount: Number(transaction.fromAmount),
        toAmount: Number(transaction.toAmount),
        exchangeRate: Number(transaction.exchangeRate),
        status: transaction.status,
        createdAt: transaction.createdAt,
      },
    };
  }
}