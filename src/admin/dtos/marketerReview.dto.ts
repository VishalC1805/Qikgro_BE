import { Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { CompanySizeEnum } from 'src/typeorm/companySize.entity';
import { CampaignSize } from 'src/typeorm/marketer/campaign.entity';
import { ReviewHeading } from 'src/typeorm/review.entity';

export class MarketerReviewDto {
  @IsString()
  @IsNotEmpty()
  heading: ReviewHeading;

  @IsString()
  @IsNotEmpty()
  review_message: string;

  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  @Max(5)
  rating: number;

  @IsNumber()
  @IsNotEmpty()
  reviewed_to: number;
}

export class CompanySizeDto {
  @IsString()
  @IsNotEmpty()
  size: CompanySizeEnum;

  @IsNumber()
  @IsNotEmpty()
  companyId: number;
}

export class CampaignSizeDto {
  @IsString()
  @IsNotEmpty()
  size: CampaignSize;

  @IsNumber()
  @IsNotEmpty()
  campaignId: number;
}

export class campaignCollabDeliverablePricing {
  @IsNumber()
  @IsNotEmpty()
  deliverableId: number;

  @IsNumber()
  @IsNotEmpty()
  amount: number;

  @IsString()
  @IsNotEmpty()
  content_verify_before: Date;

  @IsString()
  @IsNotEmpty()
  content_upload_date: Date;
}

export class CampaignCollabContractDto {
  @IsNumber()
  @IsNotEmpty()
  collabId: number;

  @IsArray()
  @ValidateNested({
    each: true,
  })
  @Type(() => campaignCollabDeliverablePricing)
  collabDeliverablesPricing: campaignCollabDeliverablePricing[];
}

export class CampaignInfluencerPricing {
  amount?: number;
  content_verify_before?: Date;
  content_upload_date?: Date;
}
