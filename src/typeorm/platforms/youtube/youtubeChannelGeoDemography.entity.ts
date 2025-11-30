import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../user.entity';
import { Youtube_channel_details } from './youtube_channels.entity';
import { Influencer } from '../../influencer/influencer.entity';

@Entity({ name: 'youtube_channel_geography_demography' })
export class YoutubeChannelGeographyDemography {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 256 })
  youtube_channel_id: string;

  @Column({ length: 256 })
  cityName: string;

  @Column({ length: 256 })
  views: string;

  @Column({ length: 4 })
  country: string;

  @Column({ default: true })
  is_active: boolean;

  @ManyToOne(
    () => Youtube_channel_details,
    (channel_details) => channel_details.channelGeoDemography,
  )
  @JoinColumn()
  channelDetails: Youtube_channel_details;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
