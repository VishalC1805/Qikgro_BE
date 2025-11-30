import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Length,
  MinLength,
} from 'class-validator';

enum Roles {
  Influencer = 'Influencer',
  Marketer = 'Marketer',
  Admin = 'Admin',
}

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  first_name: string;

  @IsString()
  last_name: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  user_password: string;

  @IsString()
  role: Roles;
}

export class VerifyOtpDto {
  @IsString()
  @IsNotEmpty()
  @Length(4)
  otp: string;
}
