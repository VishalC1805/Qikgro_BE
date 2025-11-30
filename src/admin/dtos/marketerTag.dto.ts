import { IsNotEmpty, IsNumber } from 'class-validator';
import { marketerTagsEnum } from 'src/typeorm/marketerTag.entity';

export class MarketerTagDto {
  tag: marketerTagsEnum;

  @IsNumber()
  @IsNotEmpty()
  assign_to: number;
}
