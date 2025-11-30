import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  JoinColumn,
  OneToOne,
  OneToMany,
  ManyToOne,
} from 'typeorm';
import { User } from '../user.entity';
import { Campaign } from './campaign.entity';
import { ImagesPicture } from '../imagesPicture.entity';
import { Brand } from '../brand.entity';
import { SavedInfluencers } from './savedInfluencers.entity';
import { Admin } from '../admin/admin.entity';
import { Geographic_location } from '../geographic_location.entity';
import { MarketerTags } from '../marketerTag.entity';
import { MarketerActionsUsage } from './marketerActionsUsage.entity';
import { SubscriptionPaymentDetails } from '../payment/paymentSubscribe.entity';

export enum subscriptionPlans {
  BASIC = 'Basic',
  PROFESSIONAL = 'Professional',
  BUSINESS = 'Business',
  NO_PLAN_ACTIVE = 'No Plan Active',
}

@Entity()
export class Marketer {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 30, nullable: true })
  work_at: string;

  @Column({ default: 0 })
  profile_completion: number;

  @OneToOne(() => Brand, (brand) => brand.marketer)
  @JoinColumn()
  brand_details: Brand;

  @ManyToOne(() => Geographic_location, (location) => location.influencer)
  @JoinColumn()
  city: Geographic_location;

  @OneToOne(() => User, (user) => user.marketer)
  @JoinColumn()
  user: User;

  @OneToOne(() => ImagesPicture, (image) => image.marketerLogo)
  @JoinColumn()
  company_logo: ImagesPicture;

  @OneToMany(() => Campaign, (campaign) => campaign.marketer)
  @JoinColumn()
  campaign: Campaign[];

  @OneToOne(() => SavedInfluencers, (saved) => saved.marketer)
  @JoinColumn()
  saved_influencer: SavedInfluencers;

  @ManyToOne(() => Admin, (am2) => am2.marketer)
  AM2: Admin;

  @OneToOne(() => MarketerTags, (tags) => tags.marketer)
  assign_tag: MarketerTags;

  @Column({
    type: 'enum',
    enum: subscriptionPlans,
    default: subscriptionPlans.NO_PLAN_ACTIVE,
  })
  active_plan: subscriptionPlans;

  @OneToOne(() => MarketerActionsUsage, (action_usage) => action_usage.marketer)
  @JoinColumn()
  action_usage: MarketerActionsUsage;

  @OneToMany(() => SubscriptionPaymentDetails, (subs) => subs.marketer)
  @JoinColumn()
  subscriptionPayment: SubscriptionPaymentDetails[];

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
