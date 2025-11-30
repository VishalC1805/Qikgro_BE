import { IsNotEmpty, IsNumber, IsString } from 'class-validator';
export class UpdateBrandData {
  @IsString()
  @IsNotEmpty()
  brand_name: string;

  @IsString()
  @IsNotEmpty()
  brand_website: string;

  @IsString()
  @IsNotEmpty()
  instagram_handle: string;

  @IsString()
  @IsNotEmpty()
  designation: string;

  @IsNotEmpty()
  @IsNumber()
  niche_category: number;
}
