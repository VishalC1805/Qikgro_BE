import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class AddressDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  house_no: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  street: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  landmark: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  city: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  state: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  @MaxLength(6)
  pin_code: string;
}
