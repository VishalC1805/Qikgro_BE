import { IsBoolean, IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CampaignDeliverableDto {
  @IsNumber()
  @IsNotEmpty()
  campaign_id: number;

  @IsString()
  @IsNotEmpty()
  deliverable_link: string;

  @IsNumber()
  @IsNotEmpty()
  deliverable_id: number;

  @IsString()
  @IsNotEmpty()
  deliverablePlatform: string;
}

export type CampaignStatus =
  | 'all'
  | 'applied'
  | 'selected'
  | 'hired'
  | 'completed'
  | 'rejected';

export class AgreementStatusDto {
  @IsBoolean()
  @IsNotEmpty()
  isAgreementAccepted: boolean;

  @IsString()
  @IsNotEmpty()
  status: string;
}
