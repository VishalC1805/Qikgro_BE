import { IsNumber, IsString, MinLength } from 'class-validator';

export class CreateIG_DeliverableDto {
  @IsNumber()
  reels?: number;

  @IsNumber()
  story_with_link?: number;

  @IsNumber()
  video_post?: number;

  @IsNumber()
  static_post?: number;
}

export class CreateYT_DeliverableDto {
  @IsNumber()
  dedicated_video?: number;

  @IsNumber()
  integrated_video?: number;

  @IsNumber()
  shorts?: number;
}
