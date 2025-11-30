import { IsArray, IsNotEmpty, IsNumber, IsString } from 'class-validator';

enum BroadcastForEnum {
  Influencer = 'Influencer',
  Marketer = 'Marketer',
  All = 'All',
}

export class CreateNewNotificationDto {
  @IsString()
  @IsNotEmpty()
  heading: string;

  @IsString()
  @IsNotEmpty()
  broadCastFor: BroadcastForEnum;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsNumber()
  @IsNotEmpty()
  pictureId: number;

  @IsArray()
  niche: number[];

  @IsArray()
  cities: number[];

  @IsString()
  @IsNotEmpty()
  gender: string;
}
