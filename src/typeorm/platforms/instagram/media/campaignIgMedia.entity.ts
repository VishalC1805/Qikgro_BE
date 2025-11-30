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
import { InstagramBasic } from '../instagramBasic.entity';

@Entity({
  name: 'campaign_ig_media',
})
export class CampaignIgMedia {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(
    () => InstagramBasic,
    (instagram_basic) => instagram_basic.ig_medias,
  )
  @JoinColumn()
  instagram_profile: InstagramBasic;

  @Column({ length: 56, unique: true })
  media_id: string;

  @Column({ default: null, nullable: true })
  impressions: number;

  @Column({ default: null, nullable: true })
  likes: number;

  @Column({ default: null, nullable: true })
  comments: number;

  @Column({ default: null, nullable: true })
  follows: number;

  @Column({ default: null, nullable: true })
  profile_visits: number;

  @Column({ default: null, nullable: true })
  profile_activity: number;

  @Column({ default: null, nullable: true })
  shares: number;

  @Column({ default: null, nullable: true })
  total_interactions: number;

  //   @ManyToOne(
  //     () => InstagramBasic,
  //     (instagram_basic) => instagram_basic.ig_medias,
  //   )
  //   @JoinColumn()
  //   instagram_profile: InstagramBasic;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
