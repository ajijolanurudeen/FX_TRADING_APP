
import { 
  Entity, 
  PrimaryGeneratedColumn, 
  Column, 
  CreateDateColumn,
  Index
} from 'typeorm';
import { Currency } from './wallet-balance.entity';

@Entity('fx_rate_cache')
@Index(['baseCurrency', 'targetCurrency'], { unique: true })
export class FXRateCache {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: Currency,
    enumName: 'currency_enum', 
    name: 'base_currency',
  })
  baseCurrency: Currency;

  @Column({
    type: 'enum',
    enum: Currency,
    enumName: 'currency_enum', 
    name: 'target_currency',
  })
  targetCurrency: Currency;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 8,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => parseFloat(value),
    },
  })
  rate: number;

  @CreateDateColumn({ name: 'cached_at' })
  cachedAt: Date;

  @Column({ 
    type: 'timestamp',
    name: 'expires_at' 
  })
  @Index()
  expiresAt: Date;
}

