import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Campaign } from './campaign.entity';

@Entity()
export class YoutubeDeliverables {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  dedicated_video: number;

  @Column()
  integrated_video: number;

  @Column()
  shorts: number;

  @OneToOne(() => Campaign, (campaign) => campaign.youtube_deliverables)
  @JoinColumn()
  campaign: Campaign;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
