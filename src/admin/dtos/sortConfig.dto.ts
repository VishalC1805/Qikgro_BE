import { IsNotEmpty, IsNumber, IsString, isNotEmpty } from 'class-validator';

export class SortConfigForInfluencerDto {
  @IsString()
  @IsNotEmpty()
  key: string;

  @IsString()
  @IsNotEmpty()
  orderBy: 'ASC' | 'DESC';

  @IsString()
  city: string;

  @IsString()
  gender: string;

  @IsString()
  state: string;

  @IsString()
  niche: string;
}

export class InfluencerAccountManagerDto {
  @IsNumber()
  influencer_id: number;

  @IsNumber()
  account_manager_id: number;
}

export class SortConfigForMarketerDto {
  @IsString()
  @IsNotEmpty()
  key: string;

  @IsString()
  @IsNotEmpty()
  orderBy: 'ASC' | 'DESC';
}

export class SortConfigForCampaignDto {
  @IsString()
  @IsNotEmpty()
  key: string;

  @IsString()
  @IsNotEmpty()
  orderBy: 'ASC' | 'DESC';

  @IsString()
  status: string;

  @IsString()
  campaign_name: string;

  @IsString()
  company: string;

  @IsString()
  industry: string;

  @IsString()
  niche: string;
}

export class MarketerAccountManagerDto {
  @IsNumber()
  marketer_id: number;

  @IsNumber()
  account_manager_id: number;
}

export class MarketerAccountManagerSortDto {
  @IsString()
  @IsNotEmpty()
  key: string;

  @IsString()
  @IsNotEmpty()
  orderBy: 'ASC' | 'DESC';

  marketer_id: number;

  name: string;

  niche: number;
}

export class InfluencerAccountManagerSortDto {
  @IsString()
  @IsNotEmpty()
  key: string;

  @IsString()
  @IsNotEmpty()
  orderBy: 'ASC' | 'DESC';

  influencer_id: number;
  name: string;
  niche: string;
  city: string;
  state: string;
  username: string;
}
