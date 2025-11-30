import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CampaignIgDeliverables } from '../../campaignIgDeliverables.entity';
import { CampaignCollaborationStatus } from 'src/typeorm/marketer/campaign_collaborations_status.entity';
import { AudienceDemography } from 'src/typeorm/audience_demography.entity';

@Entity()
export class IgPostMediaInsight {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ default: 0 })
  impressions: number;

  @Column({ default: 0 })
  total_interactions: number;

  @Column({ default: 0 })
  reach: number;

  @Column({ default: 0 })
  saved: number;

  @Column({ default: 0 })
  shares: number;

  @Column({ default: 0 })
  comments: number;

  @Column({ default: 0 })
  likes: number;

  @Column({ default: 0 })
  profile_visits: number;

  @Column({ default: 0 })
  profile_activity: number;

  @Column({ default: 0 })
  follows: number;

  @Column({ length: 108 })
  post_media_link: string;

  @ManyToOne(
    () => CampaignIgDeliverables,
    (igDeliverables) => igDeliverables.post_media_insights,
  )
  @JoinColumn()
  ig_deliverables: CampaignIgDeliverables;

  @ManyToOne(
    () => CampaignCollaborationStatus,
    (collab) => collab.igPostMediaInsights,
  )
  @JoinColumn()
  IgPostCollabWith: CampaignCollaborationStatus;

  @OneToOne(() => AudienceDemography, { cascade: true, eager: true })
  @JoinColumn()
  audience_demography: AudienceDemography;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true }) 
  delete_at: Date;
}
