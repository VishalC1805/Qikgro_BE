import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
  OneToOne,
  OneToMany,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { NichesCategories } from '../niches_categories.entity';
import { CampaignCollaborationStatus } from './campaign_collaborations_status.entity';
import { Marketer } from './marketer.entity';
import { CampaignEventDates } from './campaign_dates.entity';
import { CampaignReviewDetails } from '../admin/campaign_reviewed/campaign_reviewed_details.entity';
import { InstagramDeliverables } from './instagram-deliverables.entity';
import { YoutubeDeliverables } from './YoutubeDeliverables.entity';
import { CampaignProduct } from './campaignProduct.entity';
import { Languages } from '../languages.entity';
import { Geographic_location } from '../geographic_location.entity';
import { CampaignInfluencerCountCategory } from './campaignInfluencerCount.entity';
import { CampaignInfluencerCategory } from './campaignInfluencerCategory.entity';
import { CampaignTentativeBudget } from './campaignBudget.entity';
import { CampaignIgDeliverables } from '../campaign_report/campaignIgDeliverables.entity';
import { Admin } from '../admin/admin.entity';
import { CampaignYtDeliverables } from '../campaign_report/campaignYtDeliverables.entity';

export enum Campaign_Objective {
  View_And_Reach = 'View_And_Reach',
  Traffic = 'Traffic',
  Conversion = 'Conversion',
}

export enum PlatformEnum {
  Youtube = 'youtube',
  Instagram = 'instagram',
}

export enum CampaignAudienceGender {
  Any = 'Any',
  Male = 'Male',
  Female = 'Female',
}

export enum CampaignAudienceLocationType {
  Manually = 'Manually',
  Global = 'Global',
}

export enum CampaignCompensationType {
  Paid = 'Paid',
  Barter = 'Barter',
}

export enum CampaignStatusEnum {
  Active = 'Active',
  Draft = 'Draft',
  under_review = 'under_review',
  Archive = 'Archive',
  Live = 'Live',
  Completed = 'Completed',
}

export enum CampaignSize {
  brand_collab = 'BrandCollab',
  top_deals_from_popular_brands = 'TopDealsFromPopularBrands',
  deals_from_small_businesses = 'DealsFromSmallBusinesses',
  curated_collab = 'CuratedCollab',
}

@Entity()
export class Campaign {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: Campaign_Objective })
  objective: Campaign_Objective;

  @Column({ length: 255 })
  campaign_name: string;

  @Column({ length: 48 })
  instagram_handle: string;

  @Column({ type: 'enum', enum: PlatformEnum })
  platform: PlatformEnum;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  engagement_rate_min: number;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  engagement_rate_max: number;

  @Column({ type: 'enum', enum: CampaignAudienceGender })
  audience_gender: CampaignAudienceGender;

  @Column({
    type: 'enum',
    enum: CampaignAudienceGender,
    default: CampaignAudienceGender.Any,
  })
  influencer_gender: CampaignAudienceGender;

  @Column()
  audience_age_min: number;

  @Column()
  audience_age_max: number;

  @Column({ type: 'enum', enum: CampaignAudienceLocationType })
  audience_Location_type: CampaignAudienceLocationType;

  @Column({ type: 'enum', enum: CampaignCompensationType })
  compensation_type: CampaignCompensationType;

  @Column({ length: 10000, nullable: true })
  campaign_description: string;

  @Column({
    type: 'enum',
    enum: CampaignStatusEnum,
    default: CampaignStatusEnum.Draft,
  })
  status: CampaignStatusEnum;

  @ManyToOne(
    () => NichesCategories,
    (niche_category) => niche_category.campaigns,
  )
  niches_category: NichesCategories;

  @OneToOne(() => CampaignEventDates, (events) => events.campaign)
  @JoinColumn()
  campaign_event_dates: CampaignEventDates;

  @OneToOne(() => CampaignProduct, (product) => product.campaign)
  @JoinColumn()
  campaign_product: CampaignProduct;

  @ManyToOne(() => Marketer, (marketer) => marketer.campaign)
  @JoinColumn()
  marketer: Marketer;

  @OneToOne(
    () => InstagramDeliverables,
    (ig_deliverables) => ig_deliverables.campaign,
  )
  @JoinColumn()
  instagram_deliverables: InstagramDeliverables;

  @OneToOne(
    () => YoutubeDeliverables,
    (yt_deliverables) => yt_deliverables.campaign,
  )
  @JoinColumn()
  youtube_deliverables: YoutubeDeliverables;

  @ManyToMany(() => Geographic_location)
  @JoinTable()
  locations: Geographic_location[];

  @ManyToMany(() => Geographic_location)
  @JoinTable()
  influencer_locations: Geographic_location[];

  @ManyToMany(() => Languages, {
    cascade: true,
  })
  @JoinTable()
  languages: Languages[];

  @ManyToMany(() => Languages, {
    cascade: true,
  })
  @JoinTable()
  influencer_languages: Languages[];

  @ManyToOne(() => CampaignInfluencerCountCategory, (count) => count.id)
  @JoinColumn()
  number_of_influencer: CampaignInfluencerCountCategory;

  @ManyToOne(() => CampaignInfluencerCategory, (count) => count.id)
  @JoinColumn()
  influencer_category: CampaignInfluencerCategory;

  @ManyToOne(() => CampaignTentativeBudget, (budget) => budget.id)
  tentative_budget: CampaignTentativeBudget;

  @OneToMany(
    () => CampaignReviewDetails,
    (reviewDetail) => reviewDetail.campaign,
  )
  review_details: CampaignReviewDetails[];

  @OneToMany(
    () => CampaignIgDeliverables,
    (deliverables) => deliverables.campaign,
  )
  ig_deliverables: CampaignIgDeliverables[];

  @OneToMany(
    () => CampaignYtDeliverables,
    (deliverables) => deliverables.campaign,
  )
  yt_deliverables: CampaignYtDeliverables[];

  @Column({ type: 'timestamp', nullable: true })
  is_active_at: Date;

  @Column({ default: false })
  is_deleted: boolean;

  @OneToMany(
    () => CampaignCollaborationStatus,
    (collabStatus) => collabStatus.campaign,
  )
  collaboration: CampaignCollaborationStatus[];

  @ManyToOne(() => Admin, (am3) => am3.campaign)
  @JoinColumn()
  AM3: Admin;

  @Column({ type: 'enum', enum: CampaignSize, default: null })
  campaign_size: CampaignSize;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
