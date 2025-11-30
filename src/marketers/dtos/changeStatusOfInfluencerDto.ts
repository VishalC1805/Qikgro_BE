// import { IsNotEmpty, IsNumber, IsString } from 'class-validator';
// import { marketerCampaignStatus } from 'src/typeorm/marketer/campaign_collaborations_status.entity';

// export class changeStatusOfInfluencerCollaborationDto {
//   @IsNotEmpty()
//   @IsString()
//   status: marketerCampaignStatus;
// }

import { IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { campaignDeliverablesStatusEnum } from 'src/typeorm/campaignDeliverableStatus.entity';
import { marketerCampaignStatus } from 'src/typeorm/marketer/campaign_collaborations_status.entity';

export class changeStatusOfInfluencerCollaborationDto {
  @IsNotEmpty()
  @IsString()
  status: marketerCampaignStatus;

  @IsNotEmpty()
  @IsNumber()
  campaign_id: number;

  @IsNotEmpty()
  @IsNumber()
  influencer_id: number;
}

export class HireInfluencerCollaborationDto {
  @IsNotEmpty()
  @IsNumber()
  campaign_id: number;

  @IsNotEmpty()
  @IsNumber()
  influencer_id: number;
}

export class UpdateContentStatusDto {
  @IsNotEmpty()
  @IsString()
  status: campaignDeliverablesStatusEnum;

  @IsNotEmpty()
  @IsString()
  deliverable_note: string;
}
