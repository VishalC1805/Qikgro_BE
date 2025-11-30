import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsNotEmpty,
  IsNumber,
  IsString,
  Length,
  MaxLength,
  MinLength,
  IsArray,
  ValidateNested,
  IsOptional,
} from 'class-validator';
import { ValidateCollabsActionPipe } from 'src/influencers/pipes/collaborations.validate-action.pipe';
import { IgMediaTypeEnum } from 'src/typeorm/campaign_report/campaignIgDeliverables.entity';
import {
  CampaignAudienceGender,
  CampaignAudienceLocationType,
  CampaignCompensationType,
  Campaign_Objective,
  PlatformEnum,
} from 'src/typeorm/marketer/campaign.entity';

export class CreateCampaignDto {
  @IsString()
  @MinLength(8)
  @MaxLength(80)
  campaign_name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  influencer_count: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  campaign_budget: string;

  @IsBoolean()
  @IsNotEmpty()
  Is_campaign_budget_flexible: boolean;

  @IsDate()
  deadline_time: Date;

  @IsNotEmpty()
  @MaxLength(10000)
  campaign_description: string;

  @IsNumber()
  niches_categories_id: number;

  @IsNumber()
  target_audience_id: number;
}

class DeliverablesDetailsDto {
  @IsString()
  deliverableName: string;

  @IsString()
  deliverableDescription: string;

  @IsString()
  media_type: IgMediaTypeEnum;
}

export class CreateCampaignDt01 {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  objective: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(72)
  campaign_name: string;

  @IsString()
  @IsNotEmpty()
  instagram_handle: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  platform: string;

  @IsString()
  @IsNotEmpty()
  influencer_category: string;

  @IsNumber()
  @IsNotEmpty()
  engagement_rate_min: number;

  @IsNumber()
  @IsNotEmpty()
  engagement_rate_max: number;

  @IsString()
  @IsNotEmpty()
  number_of_influencer: string;

  @IsString()
  @IsNotEmpty()
  product_name: string;

  @IsString()
  @IsNotEmpty()
  product_price: string;

  @IsString()
  @IsNotEmpty()
  product_purchase_link: string;

  @IsString()
  @IsNotEmpty()
  product_images: string;

  @IsBoolean()
  @IsNotEmpty()
  product_seeding: boolean;

  @IsString()
  @IsNotEmpty()
  gender: string;

  @IsString()
  @IsNotEmpty()
  location_type: string;

  @IsString()
  @IsNotEmpty()
  applicationStartDate: string;

  @IsString()
  @IsNotEmpty()
  lastDayToApproveInfluencer: string;

  @IsString()
  @IsNotEmpty()
  contentVerification: string;

  @IsString()
  @IsNotEmpty()
  LastDayOfContentPost: string;

  @IsString()
  @IsNotEmpty()
  compensation_type: string;

  @IsString()
  @IsNotEmpty()
  tentative_budget: string;

  @IsNumber()
  reels: number;

  @IsNumber()
  story_with_link: number;

  @IsNumber()
  video_post: number;

  @IsNumber()
  static_post: number;

  @IsNumber()
  dedicated_video: number;

  @IsNumber()
  integrated_video: number;

  @IsNumber()
  shorts: number;
}

/**
 * fileDto for single file data
 */
export interface FileDto {
  lastModified: number;
  lastModifiedDate: Date;
  name: string;
  size: number;
  type: string;
  webkitRelativePath: string;
}

/**
 *
 * in this campaign there is no status comes from FH
 */
export class CreateNewCampaignDto {
  @IsString()
  @IsNotEmpty()
  objective: Campaign_Objective;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  campaign_name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(48)
  instagram_handle: string;

  @IsString()
  @IsNotEmpty()
  platform: PlatformEnum;

  @IsNumber()
  @IsNotEmpty()
  influencer_category: number;

  @IsNumber()
  niches_category_id: number;

  @IsNumber()
  @IsNotEmpty()
  engagement_rate_min: number;

  @IsNumber()
  @IsNotEmpty()
  engagement_rate_max: number;

  @IsNumber()
  @IsNotEmpty()
  number_of_influencer: number;

  @IsString()
  @IsNotEmpty()
  product_name: string;

  @IsString()
  @IsNotEmpty()
  product_price: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  product_purchase_link: string;

  @IsArray()
  product_images: {
    id: number;
    img_name: string;
  }[];

  @IsBoolean()
  @IsNotEmpty()
  product_seeding: boolean;

  @IsString()
  @IsNotEmpty()
  audience_gender: CampaignAudienceGender;

  @IsString()
  @IsNotEmpty()
  influencer_gender: CampaignAudienceGender;

  @IsNumber()
  @IsNotEmpty()
  audience_age_min: number;

  @IsNumber()
  @IsNotEmpty()
  audience_age_max: number;

  @IsArray()
  @IsNumber({}, { each: true })
  languagesIds: number[];

  @IsArray()
  @IsNumber({}, { each: true })
  influencer_languagesIds: number[];

  @IsString()
  @IsNotEmpty()
  audience_Location_type: CampaignAudienceLocationType;

  @IsArray()
  @IsNumber({}, { each: true })
  locationIds: number[];

  @IsArray()
  @IsNumber({}, { each: true })
  influencer_locationIds: number[];

  @IsString()
  @IsNotEmpty()
  applicationStartDate: string;

  @IsString()
  @IsNotEmpty()
  lastDayToApproveInfluencer: string;

  @IsString()
  @IsNotEmpty()
  contentVerification: string;

  @IsString()
  @IsNotEmpty()
  LastDayOfContentPost: string;

  @IsString()
  @IsNotEmpty()
  compensation_type: CampaignCompensationType;

  @IsNumber()
  @IsNotEmpty()
  tentative_budget: number;

  @IsString()
  @IsOptional()
  @MaxLength(10000)
  campaign_description: string;

  @IsNumber()
  reels?: number;

  @IsNumber()
  story_with_link?: number;

  @IsNumber()
  video_post?: number;

  @IsNumber()
  static_post?: number;

  @IsNumber()
  dedicated_video?: number;

  @IsNumber()
  integrated_video?: number;

  @IsNumber()
  shorts?: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DeliverablesDetailsDto)
  deliverable_details: DeliverablesDetailsDto[];
}

export class CreateCampaignStringEnumDto {
  @IsString()
  @IsNotEmpty()
  objective: Campaign_Objective;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  campaign_name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(48)
  instagram_handle: string;

  @IsString()
  @IsNotEmpty()
  platform: PlatformEnum;

  @IsNumber()
  @IsNotEmpty()
  engagement_rate_min: number;

  @IsNumber()
  @IsNotEmpty()
  engagement_rate_max: number;

  @IsString()
  @IsNotEmpty()
  audience_gender: CampaignAudienceGender;

  @IsNumber()
  @IsNotEmpty()
  audience_age_min: number;

  @IsNumber()
  @IsNotEmpty()
  audience_age_max: number;

  @IsString()
  @IsNotEmpty()
  audience_Location_type: CampaignAudienceLocationType;

  @IsString()
  @IsNotEmpty()
  compensation_type: CampaignCompensationType;

  @IsString()
  @IsOptional()
  @MaxLength(10000)
  campaign_description: string;
}
