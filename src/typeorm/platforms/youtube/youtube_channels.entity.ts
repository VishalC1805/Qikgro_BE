import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToOne,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Youtube_auth } from './youtube_auth.entity';
import { Influencer } from '../../influencer/influencer.entity';
import { Youtube_video } from './youtube_videos.entity';
import { YoutubeChannelGeographyDemography } from './youtubeChannelGeoDemography.entity';
import { YoutubeChannelDemography } from './youtubeChannelsDeography.entity';

@Entity({ name: 'youtube_channel_details' })
export class Youtube_channel_details {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Influencer, (influencer) => influencer.youtube_channel_ids)
  influencer: Influencer;

  @OneToOne(() => Youtube_auth)
  @JoinColumn()
  youtube_auth_data: Youtube_auth;

  @Column({ length: 80, unique: true })
  channel_name: string;

  @Column({ length: 80, unique: true })
  user_name: string;

  @Column({ length: 32, unique: true })
  channel_id: string;

  @Column({ length: 2000, nullable: true })
  channel_description: string;

  @Column({ length: 32, nullable: true })
  channel_publish: string;

  @Column({ default: true })
  is_active: boolean;

  @Column({ length: 200, nullable: true, unique: true })
  channel_profile_url: string;

  @Column({ length: 20 })
  total_views: string;

  @Column({ length: 16 })
  subscriber_count: string;

  @Column({ length: 10 })
  videos_uploaded: string;

  @OneToMany(() => Youtube_video, (video) => video.youtube_channel_details)
  videos_details: Youtube_video[];

  @OneToMany(
    () => YoutubeChannelDemography,
    (demography) => demography.channelDetails,
  )
  channelDemography: YoutubeChannelDemography[];

  @OneToMany(
    () => YoutubeChannelGeographyDemography,
    (location) => location.channelDetails,
  )
  channelGeoDemography: YoutubeChannelGeographyDemography[];

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
