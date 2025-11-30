import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsString,
  ValidateNested,
} from 'class-validator';

export class PricingDetailsDto {
  @IsInt()
  id: number;

  @IsNumber()
  price: number;

  @IsDateString()
  content_verify_before: string;

  @IsDateString()
  content_upload_date: string;
}

export class CreateAgreementDto {
  @IsInt()
  @IsNotEmpty()
  id: number;

  @IsString()
  @IsNotEmpty()
  brandGuideline: string;

  @IsNumber()
  @IsNotEmpty()
  ownership_duration: number;

  @IsString()
  @IsNotEmpty()
  campaign_description: string;

  @IsString()
  @IsNotEmpty()
  agreement_start: string;

  @IsString()
  @IsNotEmpty()
  agreement_end: string;

  @IsNumber()
  @IsNotEmpty()
  termination_days: number;

  @IsArray()
  @ValidateNested({ each: true })
  collab_pricing: PricingDetailsDto[];
}
