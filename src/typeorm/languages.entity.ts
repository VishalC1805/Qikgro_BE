import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToMany,
  Unique,
  OneToMany,
} from 'typeorm';
import { Campaign } from './marketer/campaign.entity';
import { Influencer } from './influencer/influencer.entity';

@Entity()
@Unique(['language_name'])
export class Languages {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 40 })
  language_name: string;

  @Column({ default: true })
  is_active: boolean;

  @OneToMany(() => Influencer, (influencer) => influencer.language)
  influencers: Influencer[];

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
