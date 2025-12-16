import {
  IsEnum,
  IsString,
  IsNumber,
  IsUUID,
  IsOptional,
  IsDateString,
} from 'class-validator';
import { TransactionType, Frequency } from '@prisma/client';

export class CreateTransactionDto {
  @IsString()
  title: string;

  @IsNumber()
  amount: number;

  @IsString()
  category: string;

  @IsOptional()
  @IsDateString()
  date?: string;

  @IsEnum(TransactionType)
  type: TransactionType;

  @IsEnum(Frequency)
  frequency: Frequency;

  @IsUUID()
  userId: string;
}
