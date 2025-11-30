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
import { Youtube_channel_details } from './youtube_channels.entity';

@Entity({ name: 'youtube_video' })
export class Youtube_video {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(
    () => Youtube_channel_details,
    (channel_details) => channel_details.videos_details,
  )
  @JoinColumn()
  youtube_channel_details: Youtube_channel_details;

  @Column({ length: 56, unique: true })
  video_id: string;

  @Column({ length: 48 })
  publish_date: string;

  @Column({ length: 56 })
  youtube_channel_id: string;

  @Column({ length: 800 })
  title: string;

  @Column({ length: 8000 })
  description: string;

  @Column({ length: 180 })
  thumbnails: string;

  @Column({ length: 800, nullable: true })
  tags: string;

  @Column({ length: 10, nullable: true })
  category_id: string;

  @Column({ length: 56, nullable: true })
  default_language: string;

  @Column({ length: 56, nullable: true })
  default_audio_language: string;

  @Column({ length: 10, default: '0' })
  views: string;

  @Column({ length: 10, default: '0' })
  likes: string;

  @Column({ length: 10, default: '0' })
  favorite_count: string;

  @Column({ length: 10, default: '0' })
  comment_count: string;

  @Column({ default: true })
  is_active: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
