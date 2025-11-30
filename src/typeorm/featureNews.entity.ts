import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ImagesPicture } from './imagesPicture.entity';
import { Admin } from './admin/admin.entity';
import { NichesCategories } from './niches_categories.entity';
import { Geographic_location } from './geographic_location.entity';

export enum GenderEnum {
  Male = 'Male',
  Female = 'Female',
  Any = 'Any',
}

export enum CampaignAudienceLocationType {
  Manually = 'Manually',
  Global = 'Global',
}

@Entity()
export class FeatureNews {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text' })
  content: string;

  @Column({ length: 255 })
  title: string;

  @Column({ type: 'enum', enum: GenderEnum, nullable: true })
  gender: GenderEnum;

  @OneToOne(() => ImagesPicture, (img) => img.feature_news)
  @JoinColumn()
  picture: ImagesPicture;

  @ManyToOne(() => Admin)
  @JoinColumn()
  postedBy: Admin;

  @Column({ type: 'enum', enum: CampaignAudienceLocationType })
  audience_Location_type: CampaignAudienceLocationType;

  @Column({
    type: 'int',
    default: 0,
    nullable: true,
  })
  position: number;

  @ManyToMany(() => NichesCategories)
  @JoinTable()
  niches: NichesCategories[];

  @ManyToMany(() => Geographic_location)
  @JoinTable()
  cities: Geographic_location[];

  @Column({ type: 'date', nullable: true })
  activeAt: Date;

  @Column({ type: 'date', nullable: true })
  endAt: Date;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
