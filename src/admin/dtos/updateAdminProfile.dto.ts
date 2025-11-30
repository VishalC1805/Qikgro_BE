import { IsNotEmpty, IsString, MaxLength, maxLength } from 'class-validator';

enum Gender {
  Male = 'M',
  Female = 'F',
  Others = 'O',
}
export class UpdateAdminProfileDto {
  @IsString()
  @IsNotEmpty()
  first_name: string;

  @IsString()
  last_name: string;

  gender: Gender;
  dob: Date;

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
