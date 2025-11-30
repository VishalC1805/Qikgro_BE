import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { IgStoryMediaInsight } from './instagram/ig_stories/ig_storiesMedia.entity';
import { IgPostMediaInsight } from './instagram/ig_post/ig_postMedia.entity';
import { CampaignCollaborationPricing } from '../marketer/campaign_collaborations_pricing.entity';
import { Campaign } from '../marketer/campaign.entity';
import { CampaignDeliverableContentStatus } from '../campaignDeliverableStatus.entity';
import { CampaignCollaborationStatus } from '../marketer/campaign_collaborations_status.entity';

export enum IgMediaTypeEnum {
  story = 'story',
  post = 'post',
}

@Entity()
export class CampaignIgDeliverables {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'enum',
    enum: IgMediaTypeEnum,
  })
  media_type: IgMediaTypeEnum;

  @Column({ length: 64 })
  deliverable_name: string;

  @Column({ length: 200 })
  deliverable_descriptions: string;

  @OneToMany(
    () => CampaignCollaborationPricing,
    (pricing) => pricing.deliverable,
  )
  collab_pricing: CampaignCollaborationPricing[];

  @OneToMany(
    () => IgStoryMediaInsight,
    (storyInsight) => storyInsight.ig_deliverables,
  )
  story_media_insights: IgStoryMediaInsight[];

  @OneToMany(
    () => IgPostMediaInsight,
    (postInsight) => postInsight.ig_deliverables,
  )
  post_media_insights: IgPostMediaInsight[];

  @ManyToMany(
    () => CampaignCollaborationStatus,
    (collab) => collab.ig_deliverables,
  )
  collabs: CampaignCollaborationStatus[];

  @ManyToOne(() => Campaign, (campaign) => campaign.ig_deliverables)
  @JoinColumn()
  campaign: Campaign;

  @OneToMany(
    () => CampaignDeliverableContentStatus,
    (deliverableStatus) => deliverableStatus.deliverable,
  )
  content_reviews: CampaignDeliverableContentStatus[];

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
