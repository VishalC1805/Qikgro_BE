import { Campaign } from 'src/typeorm/marketer/campaign.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
  JoinColumn,
  OneToOne,
  ManyToOne,
} from 'typeorm';
import { Admin } from '../admin.entity';
// review-status.enum.ts
export enum ReviewStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

@Entity()
export class CampaignReviewDetails {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 1200, nullable: true })
  reviewed_message: string;

  @Column({ type: 'enum', enum: ReviewStatus })
  reviewed_status: ReviewStatus;

  @ManyToOne(() => Campaign, (campaign) => campaign.review_details)
  @JoinColumn()
  campaign: Campaign;

  @ManyToOne(() => Admin, (ads) => ads.campaign_reviewed_details)
  @JoinColumn()
  reviewedBy: Admin;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
