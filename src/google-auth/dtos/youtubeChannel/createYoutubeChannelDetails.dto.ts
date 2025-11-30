import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateYoutubeChannelDetailsDto {
  @IsString()
  @IsNotEmpty()
  channel_name: string;

  @IsNumber()
  @IsNotEmpty()
  user_name: string;

  @IsString()
  @IsNotEmpty()
  channel_id: string;

  @IsString()
  channel_description: string;

  @IsString()
  channel_publish: string;

  @IsString()
  @IsNotEmpty()
  channel_profile_url: string;

  @IsString()
  @IsNotEmpty()
  total_views: string;

  @IsString()
  @IsNotEmpty()
  subscriber_count: string;

  @IsString()
  @IsNotEmpty()
  videos_uploaded: string;
}
