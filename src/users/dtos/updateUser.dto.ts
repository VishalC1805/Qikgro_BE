import { IsString } from 'class-validator';

enum Gender {
  Male = 'M',
  Female = 'F',
  Others = 'O',
}

export class UpdateUserDto {
  @IsString()
  first_name: string;

  @IsString()
  last_name: string;

  gender: Gender;

  dob: Date;

  contact_number: string;
}
