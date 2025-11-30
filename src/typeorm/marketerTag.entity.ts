import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Marketer } from './marketer/marketer.entity';
import { Admin } from './admin/admin.entity';

export enum marketerTagsEnum {
  small_business = 'small_business',
  medium_business = 'medium_business',
  big_business = 'big_business',
}
@Entity()
export class MarketerTags {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: marketerTagsEnum })
  company_size: marketerTagsEnum;

  @OneToOne(() => Marketer, (marketer) => marketer.assign_tag)
  @JoinColumn()
  marketer: Marketer;

  @ManyToOne(() => Admin, (admin) => admin.marketerTag)
  @JoinColumn()
  assign_by: Admin;
}
