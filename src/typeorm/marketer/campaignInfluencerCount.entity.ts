import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Unique,
} from 'typeorm';

@Entity()
@Unique(['influencer_count_title'])
export class CampaignInfluencerCountCategory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 40 })
  influencer_count_title: string;

  @Column({ length: 80, nullable: true })
  influencer_count_description: string;

  @Column({ default: 0 })
  mid: number;

  @Column({ default: true })
  is_active: boolean;

  @CreateDateColumn({ type: 'timestamp', select: false })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime', select: false })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true, select: false })
  delete_at: Date;
}
