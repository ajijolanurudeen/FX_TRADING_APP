
import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { VerifyOtpDto } from './dto/verify-Otp.dto';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * POST /auth/register
   * Register new user and send OTP
   */
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() registerDto: RegisterDto) {
    const user = await this.authService.register(
      registerDto.email,
      registerDto.password,
    );

    return {
      success: true,
      message: 'Registration successful. Please check your email for OTP.',
      data: {
        userId: user.id,
        email: user.email,
        isVerified: user.isVerified,
      },
    };
  }

  /**
   * POST /auth/verify
   * Verify user email with OTP
   */
  @Post('verify')
  @HttpCode(HttpStatus.OK)
  async verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
    const user = await this.authService.verifyOtp(
      verifyOtpDto.email,
      verifyOtpDto.otpCode,
    );

    return {
      success: true,
      message: 'Email verified successfully',
      data: {
        userId: user.id,
        email: user.email,
        isVerified: user.isVerified,
      },
    };
  }

  /**
   * POST /auth/login
   * Login and get JWT token
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto) {
    const result = await this.authService.login(
      loginDto.email,
      loginDto.password,
    );

    return {
      success: true,
      message: 'Login successful',
      data: result,
    };
  }

  /**
   * POST /auth/resend-otp
   * Resend OTP to user email
   */
  @Post('resend-otp')
  @HttpCode(HttpStatus.OK)
  async resendOtp(@Body() body: { email: string }) {
    await this.authService.resendOtp(body.email);

    return {
      success: true,
      message: 'OTP sent successfully',
    };
  }
}