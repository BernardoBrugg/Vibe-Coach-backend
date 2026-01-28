import {
  IsEnum,
  IsString,
  IsNumber,
  IsUUID,
  IsOptional,
  IsDateString,
} from 'class-validator';
import { TransactionType } from '../enums/transaction-type.enum';
import { Frequency } from '../enums/frequency.enum';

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

  @IsOptional()
  @IsUUID()
  userId: string;
}
