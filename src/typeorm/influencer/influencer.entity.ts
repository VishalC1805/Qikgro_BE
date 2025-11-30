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
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { Youtube_channel_details } from '../platforms/youtube/youtube_channels.entity';
import { Youtube_auth } from '../platforms/youtube/youtube_auth.entity';
import { User } from '../user.entity';
import { InfluencerServicePrices } from './influencer_services/influencer_service_prices.entity';
import { CampaignCollaborationStatus } from '../marketer/campaign_collaborations_status.entity';
import { Addresses } from '../addresses.entity';
import { InstagramBasic } from '../platforms/instagram/instagramBasic.entity';
import { NichesCategories } from '../niches_categories.entity';
import { Geographic_location } from '../geographic_location.entity';
import { Languages } from '../languages.entity';
import { Platform } from '../platform.entity';
import { Instagram_auth } from '../platforms/instagram/instagramAuth.entity';
import { Admin } from '../admin/admin.entity';
import { BankDetail } from '../admin/bankDetails.entity';

@Entity()
export class Influencer {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ default: true })
  IsActive: Boolean;

  @OneToOne(() => Addresses, (address) => address.influencer)
  @JoinColumn()
  addresses: Addresses;

  @ManyToOne(() => Geographic_location, (location) => location.influencer)
  @JoinColumn()
  city: Geographic_location;

  @ManyToOne(() => NichesCategories, (niche) => niche.influencers)
  @JoinColumn()
  niche: NichesCategories;

  @Column({ length: 500, nullable: true })
  interest: string;

  @ManyToOne(() => Languages, (language) => language.influencers)
  @JoinColumn()
  language: Languages;

  @OneToOne(() => User, (user) => user.influencer)
  @JoinColumn()
  user: User;

  @ManyToMany(() => Platform, (platform) => platform.influencers)
  @JoinTable()
  platforms: Platform[];

  @OneToOne(() => InfluencerServicePrices, (price) => price.influencer)
  @JoinColumn()
  influencer_pricing: InfluencerServicePrices;

  @OneToMany(() => CampaignCollaborationStatus, (status) => status.influencer)
  campaign_status: CampaignCollaborationStatus[];

  @OneToMany(() => InstagramBasic, (instagram) => instagram.influencer)
  instagram: InstagramBasic[];

  @OneToMany(
    () => Youtube_channel_details,
    (youtubeChannel) => youtubeChannel.influencer,
  )
  youtube_channel_ids: Youtube_channel_details[];

  @OneToMany(() => Youtube_auth, (youtubeAuth) => youtubeAuth.influencer)
  youtube_auth_ids: Youtube_auth[];

  @OneToMany(() => Instagram_auth, (instagramAuth) => instagramAuth.influencer)
  @JoinColumn()
  instagram_auth_ids: Instagram_auth;

  @ManyToOne(() => Admin, (am1) => am1.influencer)
  @JoinColumn()
  AM1: Admin;

  @Column({ default: 0 })
  profile_completion: number;

  @Column({
    type: 'float',
    precision: 10,
    scale: 2,
    default: 0,
    nullable: true,
  })
  qikgro_score: number;

  @OneToOne(() => BankDetail, (bankDetails) => bankDetails.influencer)
  @JoinColumn()
  bank_detail: BankDetail;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
