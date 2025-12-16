import { IsString, IsNumber, IsUUID } from 'class-validator';

export class CreateGoalDto {
  @IsString()
  title: string;

  @IsNumber()
  targetAmount: number;

  @IsUUID()
  userId: string;
}
