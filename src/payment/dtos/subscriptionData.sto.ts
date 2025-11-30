import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class SubscriptionDataDto {
  @IsString()
  @IsNotEmpty()
  plan_id: string;
}
