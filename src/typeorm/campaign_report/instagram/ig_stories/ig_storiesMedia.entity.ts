import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CampaignIgDeliverables } from '../../campaignIgDeliverables.entity';
import { CampaignCollaborationStatus } from 'src/typeorm/marketer/campaign_collaborations_status.entity';

@Entity()
export class IgStoryMediaInsight {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ default: 0 })
  replies: number;

  @Column({ default: 0 })
  reach: number;

  @Column({ default: 0 })
  shares: number;

  @Column({ default: 0 })
  total_interactions: number;

  @Column({ default: 0 })
  impressions: number;

  @Column({ default: 0 })
  profile_visits: number;

  @Column({ default: 0 })
  follows: number;

  @Column({ default: 0 })
  profile_activity: number;

  @ManyToOne(
    () => CampaignIgDeliverables,
    (igDeliverables) => igDeliverables.story_media_insights,
  )
  @JoinColumn()
  ig_deliverables: CampaignIgDeliverables;

  @ManyToOne(() => CampaignCollaborationStatus, (collab) => collab.id)
  @JoinColumn()
  IgStoryCollabWith: CampaignCollaborationStatus;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}

const a = {
  id: 1,
  impressions: 12546,
  total_interactions: 492,
  reach: 8994,
  saved: 5,
  shares: 7,
  comments: 45,
  likes: 435,
  post_media_link: '',
  IgPostCollabWith: {
    id: 8,
    status: 'hired',
    campaign: {
      id: 1,
      campaign_name: 'Natural Gemstone Jewelry',
    },
    influencer: {
      id: 2,
      user: {
        id: 4,
        first_name: 'Rodolphus',
        last_name: 'Lestrange',
        profile_picture: {
          id: 15,
          img_name: 'b27cc965-6eeb-4384-b008-73b4eb188187campaign2.png',
          img_url:
            'https://afluencer.com/wp-content/uploads/esha-vixenesha-fashion-beauty-female-influencer.webp',
        },
      },
    },
  },
  ig_deliverables: {
    id: 24,
    media_type: 'post',
    deliverable_name: 'Post a Image',
    collab_pricing: {
      id: 15,
      amount: 3400,
    },
  },
};
