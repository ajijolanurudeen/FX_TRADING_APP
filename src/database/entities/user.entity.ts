
import { 
  Entity, 
  PrimaryGeneratedColumn, 
  Column, 
  CreateDateColumn, 
  UpdateDateColumn, 
  OneToMany,
  Index
} from 'typeorm';
import { WalletBalance } from './wallet-balance.entity';
import { Transaction } from './transaction.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  @Index()
  email: string;

  @Column({ name: 'password_hash' })
  passwordHash: string;

  @Column({ name: 'is_verified', default: false })
  @Index()
  isVerified: boolean;

  @Column({ name: 'otp_code', nullable: true })
  otpCode: string | null;

  @Column({ name: 'otp_expires_at', nullable: true, type: 'timestamp' })
  otpExpiresAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => WalletBalance, (balance) => balance.user)
  walletBalances: WalletBalance[];

  @OneToMany(() => Transaction, (transaction) => transaction.user)
  transactions: Transaction[];
}