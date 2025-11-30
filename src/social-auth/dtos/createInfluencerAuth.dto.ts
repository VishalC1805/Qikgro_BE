import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class createInfluencerAuthDto {
  @IsString()
  @IsNotEmpty()
  access_token: string;

  @IsString()
  @IsNotEmpty()
  profile_id: string;

  @IsString()
  @IsNotEmpty()
  display_name: string;
}
