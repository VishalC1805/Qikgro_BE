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
import { CampaignIgDeliverables } from './campaign_report/campaignIgDeliverables.entity';
import { CampaignCollaborationStatus } from './marketer/campaign_collaborations_status.entity';
import { ImagesPicture } from './imagesPicture.entity';

export enum campaignDeliverablesStatusEnum {
  Approved = 'Approved',
  Rejected = 'Rejected',
  Pending = 'Pending',
}
@Entity()
export class CampaignDeliverableContentStatus {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'enum',
    enum: campaignDeliverablesStatusEnum,
    default: campaignDeliverablesStatusEnum.Pending,
  })
  status: campaignDeliverablesStatusEnum;

  @Column({
    length: 500,
    default: 'Your post will soon get approved. Please wait for some time.',
  })
  deliverable_note: string;

  @ManyToOne(
    () => CampaignIgDeliverables,
    (ig_deliverable) => ig_deliverable.content_reviews,
  )
  @JoinColumn()
  deliverable: CampaignIgDeliverables;

  @ManyToOne(
    () => CampaignCollaborationStatus,
    (collabStatus) => collabStatus.contentStatus,
  )
  @JoinColumn()
  collabDetail: CampaignCollaborationStatus;

  @OneToOne(() => ImagesPicture, (image) => image.contentDeliverable)
  @JoinColumn()
  content: ImagesPicture;

  @Column({ default: false })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
