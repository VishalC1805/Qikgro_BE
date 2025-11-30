import {
  IsArray,
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsString,
  ValidateNested,
} from 'class-validator';
import {
  CampaignAudienceLocationType,
  GenderEnum,
} from 'src/typeorm/featureNews.entity';

export class campaignAccountManagerDto {
  @IsNumber()
  AM3_id: number;

  @IsNumber()
  campaign_id: number;
}

export class CreateFeatureNewsDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  content: string;

  @IsString()
  gender: GenderEnum;

  @IsNumber()
  pictureId: number;

  @IsString()
  audience_Location_type: CampaignAudienceLocationType;

  @IsArray()
  locationIds: number[];

  @IsDateString()
  activeAt: string;

  @IsDateString()
  endAt: string;

  @IsArray()
  nicheIds: number[];
}
