import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class createInfluencerInstagramProfileDto {
  @IsString()
  biography: string;

  @IsString()
  instagram_user_id: string;

  @IsString()
  ig_id: string;

  @IsNumber()
  followers: number;

  @IsNumber()
  following: number;

  @IsNumber()
  media_count: number;

  @IsString()
  profile_picture_url: string;

  @IsString()
  instagram_name: string;

  @IsString()
  username: string;

  @IsString()
  website: string;
}
