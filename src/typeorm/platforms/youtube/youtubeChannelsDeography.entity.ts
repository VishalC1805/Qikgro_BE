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
  OneToMany,
} from 'typeorm';
import { User } from '../../user.entity';
import { Youtube_channel_details } from './youtube_channels.entity';
import { Influencer } from '../../influencer/influencer.entity';

@Entity({ name: 'youtube_channel_demography' })
export class YoutubeChannelDemography {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(
    () => Youtube_channel_details,
    (channel_details) => channel_details.channelDemography,
  )
  @JoinColumn()
  channelDetails: Youtube_channel_details;

  @Column({ length: 256 })
  youtube_channel_id: string;

  @Column({ type: 'float', nullable: true })
  'male_age13-17': number;

  @Column({ type: 'float', nullable: true })
  'male_age18-24': number;

  @Column({ type: 'float', nullable: true })
  'male_age25-34': number;

  @Column({ type: 'float', nullable: true })
  'male_age35-44': number;

  @Column({ type: 'float', nullable: true })
  'male_age45-54': number;

  @Column({ type: 'float', nullable: true })
  'male_age55-64': number;

  @Column({ type: 'float', nullable: true })
  'male_age65-': number;

  @Column({ type: 'float', nullable: true })
  'female_age13-17': number;

  @Column({ type: 'float', nullable: true })
  'female_age18-24': number;

  @Column({ type: 'float', nullable: true })
  'female_age25-34': number;

  @Column({ type: 'float', nullable: true })
  'female_age35-44': number;

  @Column({ type: 'float', nullable: true })
  'female_age45-54': number;

  @Column({ type: 'float', nullable: true })
  'female_age55-64': number;

  @Column({ type: 'float', nullable: true })
  'female_age65-': number;

  @Column({ default: true })
  is_active: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
