import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
} from 'typeorm';
import { Campaign } from './campaign.entity';
@Entity()
export class InstagramDeliverables {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  reels: number;

  @Column()
  story_with_link: number;

  @Column()
  video_post: number;

  @Column()
  static_post: number;

  @OneToOne(() => Campaign, (campaign) => campaign.instagram_deliverables)
  @JoinColumn()
  campaign: Campaign;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
