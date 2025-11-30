import {
  Column,
  Entity,
  JoinColumn,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  OneToOne,
} from 'typeorm';
import { InfluencerServicePrices } from './influencer_service_prices.entity';

@Entity({ name: 'youtube_service_prices' })
export class YoutubeServicePrices {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'float',
    precision: 10,
    scale: 2,
    default: 0,
    nullable: true,
  })
  shorts: number;

  @Column({
    type: 'float',
    precision: 10,
    scale: 2,
    default: 0,
    nullable: true,
  })
  integrated_video: number;

  @Column({
    type: 'float',
    precision: 10,
    scale: 2,
    default: 0,
    nullable: true,
  })
  dedicated_video: number;

  @OneToOne(
    () => InfluencerServicePrices,
    (servicePrice) => servicePrice.youtube_service_price,
  )
  @JoinColumn()
  influencerPrices: InfluencerServicePrices;

  @Column()
  platform_id: number;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;
}
