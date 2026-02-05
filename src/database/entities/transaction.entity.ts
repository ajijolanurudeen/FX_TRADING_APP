import { 
  Entity, 
  PrimaryGeneratedColumn, 
  Column, 
  CreateDateColumn, 
  UpdateDateColumn, 
  ManyToOne, 
  JoinColumn,
  Index
} from 'typeorm';
import { User } from './user.entity';
import { Currency } from './wallet-balance.entity';

export enum TransactionType {
  DEPOSIT = 'DEPOSIT',
  CONVERSION = 'CONVERSION',
  TRADE = 'TRADE',
  WITHDRAWAL = 'WITHDRAWAL',
}

export enum TransactionStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REVERSED = 'REVERSED',
}

@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  @Index()
  userId: string;

  @Column({
    type: 'enum',
    enum: TransactionType,
    enumName: 'transaction_type_enum', 
  })
  @Index()
  type: TransactionType;

  @Column({
    type: 'enum',
    enum: Currency,
    enumName: 'currency_enum', 
    name: 'from_currency',
    nullable: true,
  })
  fromCurrency: Currency | null;

  @Column({
    type: 'enum',
    enum: Currency,
    enumName: 'currency_enum', 
    name: 'to_currency',
    nullable: true,
  })
  toCurrency: Currency | null;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 4,
    name: 'from_amount',
    nullable: true,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => value ? parseFloat(value) : null,
    },
  })
  fromAmount: number | null;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 4,
    name: 'to_amount',
    nullable: true,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => value ? parseFloat(value) : null,
    },
  })
  toAmount: number | null;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 8,
    name: 'exchange_rate',
    nullable: true,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => value ? parseFloat(value) : null,
    },
  })
  exchangeRate: number | null;

  @Column({
    type: 'enum',
    enum: TransactionStatus,
    enumName: 'transaction_status_enum', 
    default: TransactionStatus.PENDING,
  })
  @Index()
  status: TransactionStatus;

  @Column({ unique: true })
  @Index()
  reference: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any> | null;

  @CreateDateColumn({ name: 'created_at' })
  @Index()
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => User, (user) => user.transactions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user: User;
}

