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

@Entity({ name: 'youtube_auth' })
export class Youtube_auth {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Influencer, (influencer) => influencer.youtube_auth_ids)
  influencer: Influencer;

  @OneToOne(() => Youtube_channel_details)
  @JoinColumn()
  youtube_channel_data: Youtube_channel_details;

  @Column({ length: 256 })
  access_token: string;

  @Column({ length: 128 })
  refresh_token: string;

  @Column()
  expires_in: number;

  @Column({ length: 128 })
  token_type: string;

  @Column({ length: 80 })
  scope: string;

  @Column({ default: true })
  is_active: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
