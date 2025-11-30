import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class UpdateUserPasswordDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  CurrentPassword: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  NewPassword: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  NewConfirmPassword: string;
}
