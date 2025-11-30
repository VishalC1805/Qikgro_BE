import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class createVideoDataDto {
  @IsString()
  @IsNotEmpty()
  video_id: string;

  @IsNumber()
  @IsNotEmpty()
  publish_date: string;

  @IsString()
  @IsNotEmpty()
  youtube_channel_id: string;

  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsString()
  @IsNotEmpty()
  thumbnails: string;

  @IsString()
  tags: string;

  @IsString()
  @IsNotEmpty()
  category_id: string;

  @IsString()
  @IsNotEmpty()
  default_language: string;

  @IsString()
  @IsNotEmpty()
  default_audio_language: string;

  @IsString()
  @IsNotEmpty()
  views: string;

  @IsString()
  @IsNotEmpty()
  likes: string;

  @IsString()
  @IsNotEmpty()
  favorite_count: string;

  @IsString()
  @IsNotEmpty()
  comment_count: string;
}
