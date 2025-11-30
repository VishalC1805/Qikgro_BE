import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
// import { IgStoryMediaInsight } from './instagram/ig_stories/ig_storiesMedia.entity';
// import { IgPostMediaInsight } from './instagram/ig_post/ig_postMedia.entity';
import { CampaignCollaborationStatus } from '../marketer/campaign_collaborations_status.entity';
import { Campaign } from '../marketer/campaign.entity';

export enum YtMediaTypeEnum {
  story = 'story',
  post = 'post',
}

@Entity()
export class CampaignYtDeliverables {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'enum',
    enum: YtMediaTypeEnum,
  })
  media_type: YtMediaTypeEnum;

  @Column({ length: 64 })
  deliverable_name: string;

  @Column({ length: 200 })
  deliverable_descriptions: string;

  //   @OneToMany(
  //     () => IgStoryMediaInsight,
  //     (storyInsight) => storyInsight.ig_deliverables,
  //   )
  //   @JoinColumn()
  //   story_media_insights: IgStoryMediaInsight[];

  //   @OneToMany(
  //     () => IgPostMediaInsight,
  //     (postInsight) => postInsight.ig_deliverables,
  //   )
  //   @JoinColumn()
  //   post_media_insights: IgPostMediaInsight[];

  @ManyToMany(
    () => CampaignCollaborationStatus,
    (collab) => collab.yt_deliverable,
  )
  @JoinTable()
  collabs: CampaignCollaborationStatus[];

  @ManyToOne(() => Campaign, (campaign) => campaign.ig_deliverables)
  @JoinColumn()
  campaign: Campaign;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
