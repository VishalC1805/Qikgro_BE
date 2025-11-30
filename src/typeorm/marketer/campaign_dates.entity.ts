import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
  DeleteDateColumn,
  UpdateDateColumn,
  OneToOne,
} from 'typeorm';
import { Campaign } from './campaign.entity';

@Entity()
export class CampaignEventDates {
  @PrimaryGeneratedColumn()
  event_id: number;

  @OneToOne(() => Campaign, (campaign) => campaign.campaign_event_dates)
  @JoinColumn()
  campaign: Campaign;

  @Column({ type: 'date' })
  application_start_date: Date;

  @Column({ type: 'date' })
  approve_influencer_last_date: Date;

  @Column({ type: 'date' })
  content_verification_date: Date;

  @Column({ type: 'date' })
  post_on_social_media_end_day: Date;

  @CreateDateColumn({ type: 'timestamp', select: false })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime', select: false })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true, select: false })
  delete_at: Date;
}
