import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CampaignCollaborationStatus } from './campaign_collaborations_status.entity';
import { CampaignIgDeliverables } from '../campaign_report/campaignIgDeliverables.entity';

@Entity()
export class CampaignCollaborationPricing {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ default: 0 })
  amount: number;

  @Column({ type: 'datetime', nullable: true })
  content_verify_before: Date;

  @Column({ type: 'datetime', nullable: true })
  content_upload_date: Date;

  @ManyToOne(
    () => CampaignCollaborationStatus,
    (collab) => collab.collab_pricing,
  )
  collab: CampaignCollaborationStatus;

  @ManyToOne(
    () => CampaignIgDeliverables,
    (igDeliverable) => igDeliverable.collab_pricing,
  )
  @JoinColumn()
  deliverable: CampaignIgDeliverables;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
