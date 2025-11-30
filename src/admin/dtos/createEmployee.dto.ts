import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Length,
  MaxLength,
  MinLength,
} from 'class-validator';
import { AdminRoles } from 'src/typeorm/admin/admin.entity';
import { ReviewStatus } from 'src/typeorm/admin/campaign_reviewed/campaign_reviewed_details.entity';

export class CreateEmployeeDto {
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
  role: AdminRoles;
}
