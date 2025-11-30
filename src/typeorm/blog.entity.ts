import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ImagesPicture } from './imagesPicture.entity';
import { Admin } from './admin/admin.entity';

export enum BlogStatus {
  Active = 'Active',
  Draft = 'Draft',
  Deleted = 'Deleted',
}

export enum BlogCategory {
  INFLUENCER_MARKETING = 'INFLUENCER_MARKETING',
  YOUTUBE_INFLUENCER_MARKETING = 'YOUTUBE_INFLUENCER_MARKETING',
  INSTAGRAM_INFLUENCER_MARKETING = 'INSTAGRAM_INFLUENCER_MARKETING',
  INFLUENCER_DISCOVERY = 'INFLUENCER_DISCOVERY',
  INFLUENCER_MANAGEMENT = 'INFLUENCER_MANAGEMENT',
  MEASUREMENT_AND_ROI = 'MEASUREMENT_AND_ROI',
  NEW_AT_QIKGRO = 'NEW_AT_QIKGRO',
  BRAND_STORIES = 'BRAND_STORIES',
  ALL = 'ALL',
}

@Entity()
export class Blog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text' })
  content: string;

  @Column({ length: 255 })
  title: string;

  @OneToOne(() => ImagesPicture, (img) => img.blogPicture)
  picture: ImagesPicture;

  @OneToMany(() => ImagesPicture, (img) => img.blogContent)
  @JoinColumn()
  contentImages: ImagesPicture[];

  @ManyToOne(() => Admin, (admin) => admin.blogs)
  @JoinColumn()
  postedBy: Admin;

  @Column({ type: 'enum', enum: BlogStatus, default: BlogStatus.Active })
  status: BlogStatus;

  @Column({
    type: 'enum',
    enum: BlogCategory,
  })
  category: BlogCategory;

  @Column({ default: 0 })
  likes: number;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
