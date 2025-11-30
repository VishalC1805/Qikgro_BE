import { IsNotEmpty, IsNumber, IsString, MaxLength } from 'class-validator';

export class PersonalDetailsUpdateDto {
  @IsString()
  @IsNotEmpty()
  interest: string;

  @IsNotEmpty()
  @IsNumber()
  city: number;

  @IsNumber()
  @IsNotEmpty()
  niche: number;

  @IsNumber()
  @IsNotEmpty()
  language: number;
}

export class InfluencerAddressDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  full_name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  house_no: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  street: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  landmark: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  city: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  state: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(12)
  pin_code: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(13)
  mobile_no: string;
}
