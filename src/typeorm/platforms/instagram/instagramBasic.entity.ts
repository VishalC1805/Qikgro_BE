import { Influencer } from 'src/typeorm/influencer/influencer.entity';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Instagram_auth } from './instagramAuth.entity';
import { IgMedia } from './media/igMedia.entity';
import { IgStory } from './media/story.entity';
import { InstagramProfileInsight } from './instagramProfileInsights.entity';
import { AudienceDemography } from 'src/typeorm/audience_demography.entity';
import { InstagramAccountDemographyInsights } from './instagramAudienceDemography.entity';

@Entity({ name: 'instagram_basic' })
export class InstagramBasic {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 600, nullable: true })
  biography: string;

  @Column({ length: 60, unique: true })
  instagram_user_id: string;

  @Column({ length: 32 })
  ig_id: string;

  @Column({ default: 0 })
  followers: number;

  @Column({ type: 'float', precision: 3, scale: 2, default: 0, nullable: true })
  followersGrowth: number;

  @Column({ default: 0 })
  following: number;

  @Column({ type: 'float', precision: 3, scale: 2, default: 0, nullable: true })
  followingGrowth: number;

  @Column({ type: 'float', precision: 3, scale: 2, default: 0, nullable: true })
  engagement_rate: number;

  @Column({ type: 'float', precision: 3, scale: 2, default: 0, nullable: true })
  engagement_growth: number;

  @Column({ default: 0 })
  media_count: number;

  @Column({ length: 600, nullable: true })
  profile_picture_url: string;

  @Column({ length: 64 })
  instagram_name: string;

  @Column({ length: 60 })
  username: string;

  @Column({ length: 600, nullable: true })
  website: string;

  @Column({ default: true })
  is_active: boolean;

  @ManyToOne(() => Influencer, (influencer) => influencer.instagram)
  @JoinColumn()
  influencer: Influencer;

  @OneToOne(() => Instagram_auth)
  @JoinColumn()
  instagram_auth_details: Instagram_auth;

  @OneToMany(() => IgMedia, (video) => video.instagram_profile)
  ig_medias: IgMedia[];

  @OneToMany(() => IgStory, (story) => story.instagram_profile)
  ig_stories: IgStory[];

  @OneToMany(
    () => InstagramProfileInsight,
    (insight) => insight.instagram_profile,
  )
  ig_insights: InstagramProfileInsight[];

  @OneToOne(
    () => InstagramAccountDemographyInsights,
    (insight) => insight.instagram_basic,
  )
  @JoinColumn()
  instagramInsight: InstagramAccountDemographyInsights;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
