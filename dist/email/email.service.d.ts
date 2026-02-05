export declare class EmailService {
    private readonly logger;
    private transporter;
    constructor();
    sendOTP(email: string, otpCode: string): Promise<void>;
    sendTransactionConfirmation(email: string, transaction: any): Promise<void>;
}
