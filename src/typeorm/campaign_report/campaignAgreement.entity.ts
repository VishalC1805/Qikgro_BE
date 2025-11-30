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
import { CampaignCollaborationStatus } from '../marketer/campaign_collaborations_status.entity';
import { Admin } from '../admin/admin.entity';
@Entity()
export class CampaignInfluencerAgreement {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 5000, nullable: true })
  brandGuideline: string;

  @Column({ default: 12 })
  ownership_duration: number;

  @Column({ length: 10000, nullable: true })
  campaign_description: string;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  agreement_start: Date;

  @Column({ type: 'datetime', nullable: true })
  agreement_end: Date;

  @Column({ default: 7 })
  termination_days: number;

  @Column({ type: 'datetime', nullable: true })
  agreement_accepted_at: Date;

  @Column({ default: false })
  influencerAcceptAgreement: boolean;

  @OneToOne(() => CampaignCollaborationStatus, (collab) => collab.agreement)
  @JoinColumn()
  collaborations: CampaignCollaborationStatus;

  @ManyToOne(() => Admin)
  createdBy: Admin;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
