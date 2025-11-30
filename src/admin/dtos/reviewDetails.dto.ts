import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ReviewStatus } from 'src/typeorm/admin/campaign_reviewed/campaign_reviewed_details.entity';

export class ReviewDetailDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(5000)
  reviewed_message: string;

  @IsString()
  reviewed_status: ReviewStatus;
}
