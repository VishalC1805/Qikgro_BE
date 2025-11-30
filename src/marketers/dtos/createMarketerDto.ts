import { IsString, MinLength } from 'class-validator';

export class CreateMarketerDto {
  @IsString()
  @MinLength(3)
  designation: string;

  @IsString()
  @MinLength(3)
  work_at: string;
}
