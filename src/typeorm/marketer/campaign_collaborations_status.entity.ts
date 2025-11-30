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
import { Influencer } from '../influencer/influencer.entity';
import { Campaign } from './campaign.entity';
import { ActionTimeline } from '../timeAction.entity';
import { CampaignIgDeliverables } from '../campaign_report/campaignIgDeliverables.entity';
import { CampaignDeliverableContentStatus } from '../campaignDeliverableStatus.entity';
import { CampaignCollaborationPricing } from './campaign_collaborations_pricing.entity';
import { CampaignInfluencerAgreement } from '../campaign_report/campaignAgreement.entity';
import { CampaignYtDeliverables } from '../campaign_report/campaignYtDeliverables.entity';
import { IgPostMediaInsight } from '../campaign_report/instagram/ig_post/ig_postMedia.entity';

export enum marketerCampaignStatus {
  APPLIED = 'applied',
  SELECTED = 'selected',
  HIRED = 'hired',
  COMPLETED = 'completed',
  REJECTED = 'rejected',
}

@Entity()
export class CampaignCollaborationStatus {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'enum',
    enum: marketerCampaignStatus,
    default: marketerCampaignStatus.APPLIED,
  })
  status: marketerCampaignStatus;

  @ManyToOne(() => Campaign, (campaign) => campaign.collaboration)
  @JoinColumn()
  campaign: Campaign;

  @ManyToOne(() => Influencer, (influencer) => influencer.campaign_status)
  @JoinColumn()
  influencer: Influencer;

  @OneToOne(
    () => CampaignInfluencerAgreement,
    (agreement) => agreement.collaborations,
  )
  agreement: CampaignInfluencerAgreement;

  @OneToMany(() => ActionTimeline, (timeline) => timeline.campaignCollaboration)
  statusTimelines: ActionTimeline[];

  @OneToMany(() => CampaignCollaborationPricing, (pricing) => pricing.collab)
  collab_pricing: CampaignCollaborationPricing[];

  @ManyToMany(
    () => CampaignIgDeliverables,
    (igDeliverables) => igDeliverables.collabs,
  )
  @JoinTable()
  ig_deliverables: CampaignIgDeliverables[];

  @ManyToMany(
    () => CampaignYtDeliverables,
    (ytDeliverables) => ytDeliverables.collabs,
  )
  @JoinTable()
  yt_deliverable: CampaignYtDeliverables[];

  @OneToMany(
    () => CampaignDeliverableContentStatus,
    (contentStatus) => contentStatus.collabDetail,
  )
  contentStatus: CampaignDeliverableContentStatus[];

  @OneToMany(
    () => IgPostMediaInsight,
    (postInsight) => postInsight.IgPostCollabWith,
  )
  igPostMediaInsights: IgPostMediaInsight[];

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
