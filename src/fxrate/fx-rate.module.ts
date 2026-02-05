
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { FXRateController } from './fx-rate.controller';
import { FXRateService } from './fx-rate.service';
import { FXRateCache } from '../database/entities/fx-rate-cache.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([FXRateCache]),
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 5,
    }),
  ],
  controllers: [FXRateController],
  providers: [FXRateService],
  exports: [FXRateService],
})
export class FXRateModule {}