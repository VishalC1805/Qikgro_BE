import { IsString, MaxLength } from 'class-validator';

export class InfluencerBankDetails {
  @IsString()
  @MaxLength(16)
  account_number: string;

  @IsString()
  @MaxLength(10)
  pan_number: string;

  @IsString()
  @MaxLength(11)
  ifsc: string;
}
