import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  Unique,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Campaign } from './marketer/campaign.entity';
import { Brand } from './brand.entity';
import { Influencer } from './influencer/influencer.entity';

@Entity()
@Unique(['niche_name'])
export class NichesCategories {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 64 })
  niche_name: string;

  @Column({ default: true })
  is_active: boolean;

  @OneToMany(() => Campaign, (campaign) => campaign.niches_category)
  @JoinColumn({ name: 'campaign_id' })
  campaigns: Campaign[];

  @OneToMany(() => Influencer, (influencer) => influencer.niche)
  influencers: Influencer[];

  @OneToMany(() => Brand, (campaign) => campaign.niche_category)
  @JoinColumn({ name: 'brand_id' })
  brands: Brand[];

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
