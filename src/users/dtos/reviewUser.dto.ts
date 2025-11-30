import { IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { ReviewHeading } from 'src/typeorm/review.entity';

export class ReviewUserDto {
  @IsString()
  @IsNotEmpty()
  heading: ReviewHeading;

  @IsNumber()
  @IsNotEmpty()
  rating: number;

  @IsString()
  review_message: string;

  @IsNumber()
  reviewed_to: number;
}
