import { IsString, IsUUID } from 'class-validator';

export class CreateChatDto {
  @IsUUID()
  userId: string;

  @IsString()
  message: string;
}
