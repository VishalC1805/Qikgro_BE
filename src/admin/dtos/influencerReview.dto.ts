import { IsNotEmpty, IsNumber, IsString, Max, Min } from 'class-validator';
import { ReviewHeading } from 'src/typeorm/review.entity';

export class InfluencerReviewDto {
  @IsString()
  @IsNotEmpty()
  heading: ReviewHeading;

  @IsString()
  @IsNotEmpty()
  review_message: string;

  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  @Max(5)
  rating: number;

  @IsNumber()
  @IsNotEmpty()
  reviewed_to: number;
}
