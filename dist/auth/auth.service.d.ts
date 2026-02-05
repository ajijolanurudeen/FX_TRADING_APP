import { Repository } from 'typeorm';
import { User } from '../database/entities/user.entity';
import { JwtService } from '@nestjs/jwt';
import { EmailService } from '../email/email.service';
export declare class AuthService {
    private userRepository;
    private jwtService;
    private emailService;
    private readonly OTP_EXPIRY_MINUTES;
    constructor(userRepository: Repository<User>, jwtService: JwtService, emailService: EmailService);
    register(email: string, password: string): Promise<User>;
    verifyOtp(email: string, otpCode: string): Promise<User>;
    login(email: string, password: string): Promise<{
        accessToken: string;
        user: any;
    }>;
    resendOtp(email: string): Promise<void>;
    private generateOTP;
    validateUser(userId: string): Promise<User>;
}
