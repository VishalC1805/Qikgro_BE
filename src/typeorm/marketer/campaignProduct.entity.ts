import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { ImagesPicture } from '../imagesPicture.entity';
import { Campaign } from './campaign.entity';

@Entity({ name: 'campaign_product' })
export class CampaignProduct {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 120 })
  product_name: string;

  @Column({ length: 400 })
  product_purchase_link: string;

  @Column({ length: 10 })
  product_price: string;

  @Column({ default: false })
  product_seeding: boolean;

  @OneToMany(() => ImagesPicture, (image) => image.campaignProduct)
  product_images: ImagesPicture[];

  @OneToOne(() => Campaign, (campaign) => campaign.campaign_product)
  campaign: Campaign;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
