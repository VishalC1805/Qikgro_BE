import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsString,
  MaxLength,
  IsArray,
} from 'class-validator';
export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  product_name: string;

  @IsString()
  @IsNotEmpty()
  product_price: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  product_purchase_link: string;

  @IsArray()
  product_images: {
    id: number;
    img_name: string;
  }[];

  @IsBoolean()
  @IsNotEmpty()
  product_seeding: boolean;
}
