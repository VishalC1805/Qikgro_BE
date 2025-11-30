// user-insight.entity.ts

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  DeleteDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { InstagramBasic } from './instagramBasic.entity';

@Entity()
export class InstagramProfileInsight {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ default: 0 })
  impressions: number;

  @Column({ default: 0 })
  reach: number;

  @Column({ default: 0 })
  follower_count: number;

  @Column({ default: 0 })
  profile_views: number;

  @Column('decimal',{ precision: 10, scale: 2, default: 0 })
  engagement_rate: number;

  @Column({ type: 'datetime' })
  endTime: Date;

  @ManyToOne(
    () => InstagramBasic,
    (instagram_basic) => instagram_basic.ig_insights,
  )
  @JoinColumn()
  instagram_profile: InstagramBasic;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
