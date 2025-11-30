import {
  Column,
  Entity,
  JoinColumn,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  OneToOne,
} from 'typeorm';
import { Influencer } from '../influencer.entity';
import { YoutubeServicePrices } from './youtube_services_prices.entity';
import { InstagramServicePrices } from './instagram_service_price.entity';

@Entity({ name: 'influencer_service_prices' })
export class InfluencerServicePrices {
  @PrimaryGeneratedColumn()
  id: number;

  @OneToOne(
    () => YoutubeServicePrices,
    (youtubeService) => youtubeService.influencerPrices,
  )
  @JoinColumn()
  youtube_service_price: YoutubeServicePrices;

  @OneToOne(
    () => InstagramServicePrices,
    (instagramService) => instagramService.influencerPrices,
  )
  @JoinColumn()
  instagram_service_price: InstagramServicePrices;

  @OneToOne(() => Influencer, (price) => price.influencer_pricing)
  @JoinColumn()
  influencer: Influencer;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;
}
