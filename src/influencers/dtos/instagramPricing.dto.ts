import { IsString } from 'class-validator';

export class InstagramPricingDto {
  @IsString()
  sponsored_image_post: string;

  @IsString()
  reels: string;

  @IsString()
  giveaways_and_contests: string;

  @IsString()
  takeover: string;

  @IsString()
  stories_swipe_link: string;

  @IsString()
  stories: string;

  @IsString()
  igtv: string;

  @IsString()
  shout_outs: string;

  @IsString()
  live_streaming: string;
}
