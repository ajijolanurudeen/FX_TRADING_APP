
import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;

  constructor() {
    // Initialize email transporter
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  /**
   * Send OTP email to user
   */
  async sendOTP(email: string, otpCode: string): Promise<void> {
    const mailOptions = {
      from: `"FX Trading App" <${process.env.SMTP_USER}>`,
      to: email,
      subject: 'Verify Your Email - FX Trading App',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Email Verification</h2>
          <p>Thank you for registering with FX Trading App!</p>
          <p>Your verification code is:</p>
          <div style="background-color: #f4f4f4; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; margin: 20px 0;">
            ${otpCode}
          </div>
          <p>This code will expire in 10 minutes.</p>
          <p style="color: #666; font-size: 12px; margin-top: 30px;">
            If you didn't request this code, please ignore this email.
          </p>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      this.logger.log(`OTP email sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send OTP email to ${email}`, error.stack);
      throw new Error('Failed to send verification email');
    }
  }

  /**
   * Send transaction confirmation email
   */
  async sendTransactionConfirmation(
    email: string,
    transaction: any,
  ): Promise<void> {
    const mailOptions = {
      from: `"FX Trading App" <${process.env.SMTP_USER}>`,
      to: email,
      subject: 'Transaction Confirmation - FX Trading App',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Transaction Confirmation</h2>
          <p>Your transaction has been completed successfully!</p>
          <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            <tr style="background-color: #f4f4f4;">
              <td style="padding: 10px; border: 1px solid #ddd;"><strong>Reference:</strong></td>
              <td style="padding: 10px; border: 1px solid #ddd;">${transaction.reference}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd;"><strong>Type:</strong></td>
              <td style="padding: 10px; border: 1px solid #ddd;">${transaction.type}</td>
            </tr>
            <tr style="background-color: #f4f4f4;">
              <td style="padding: 10px; border: 1px solid #ddd;"><strong>Amount:</strong></td>
              <td style="padding: 10px; border: 1px solid #ddd;">${transaction.fromAmount} ${transaction.fromCurrency}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd;"><strong>Status:</strong></td>
              <td style="padding: 10px; border: 1px solid #ddd; color: green;"><strong>${transaction.status}</strong></td>
            </tr>
          </table>
          <p style="color: #666; font-size: 12px;">
            Thank you for using FX Trading App!
          </p>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      this.logger.log(`Transaction confirmation email sent to ${email}`);
    } catch (error) {
      this.logger.error(
        `Failed to send transaction confirmation to ${email}`,
        error.stack,
      );
    }
  }
}
