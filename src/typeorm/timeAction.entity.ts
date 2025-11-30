import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { CampaignCollaborationStatus } from './marketer/campaign_collaborations_status.entity';
export enum marketerCampaignStatus {
  APPLIED = 'applied',
  SELECTED = 'selected',
  HIRED = 'hired',
  COMPLETED = 'completed',
  REJECTED = 'rejected',
}
@Entity()
export class ActionTimeline {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'enum',
    enum: marketerCampaignStatus,
  })
  status: marketerCampaignStatus;

  @ManyToOne(
    () => CampaignCollaborationStatus,
    (collaboration) => collaboration.statusTimelines,
  )
  @JoinColumn()
  campaignCollaboration: CampaignCollaborationStatus;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;
}
