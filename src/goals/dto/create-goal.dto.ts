import { IsString, IsNumber, IsOptional } from 'class-validator';

export class CreateGoalDto {
  @IsString()
  title: string;

  @IsNumber()
  targetAmount: number;

  @IsString()
  @IsOptional()
  userId: string;
}
