import { IsNotEmpty, IsString } from 'class-validator';
export class CreateCampaignEventDatesDto {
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
}
