import {
  Column,
  Entity,
  JoinColumn,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  OneToOne,
} from 'typeorm';
import { InfluencerServicePrices } from './influencer_service_prices.entity';

@Entity({ name: 'instagram_service_prices' })
export class InstagramServicePrices {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  sponsored_image_post: string;

  @Column({ nullable: true })
  reels: string;

  @Column({ nullable: true })
  giveaways_and_contests: string;

  @Column({ nullable: true })
  takeover: string;

  @Column({ nullable: true })
  stories_swipe_link: string;

  @Column({ nullable: true })
  stories: string;

  @Column({ nullable: true })
  igtv: string;

  @Column({ nullable: true })
  shout_outs: string;

  @Column({ nullable: true })
  live_streaming: string;

  @Column({ nullable: true })
  affiliate_rates: string;

  @OneToOne(
    () => InfluencerServicePrices,
    (servicePrice) => servicePrice.instagram_service_price,
  )
  @JoinColumn()
  influencerPrices: InfluencerServicePrices;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;
}
