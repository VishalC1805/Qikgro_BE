import { IsNotEmpty, IsNumber, IsString, Length } from 'class-validator';

export class AppreciateMessageDto {
  @IsString()
  @IsNotEmpty()
  @Length(10, 256)
  appreciate_message: string;

  @IsNumber()
  @IsNotEmpty()
  appreciated_to: number;
}
