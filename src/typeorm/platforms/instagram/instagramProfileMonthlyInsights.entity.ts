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

@Entity('instagram_profile_monthly_insight')
export class InstagramProfileMonthlyInsight {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ default: 0 })
  likes: number;

  @Column({ default: 0 })
  comment: number;

  @Column({ default: 0 })
  saves: number;

  @Column({ default: 0 })
  share: number;

  @Column({ default: 0 })
  follower_count: number;

  @Column({ default: 0 })
  engagement: number;

  @Column({ default: 0 })
  post_count: number;

  @Column({ type: 'datetime' })
  endTime: Date;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
