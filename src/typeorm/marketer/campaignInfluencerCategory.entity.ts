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
@Unique(['category_title'])
export class CampaignInfluencerCategory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 80 })
  category_title: string;

  @Column({ length: 80, nullable: true })
  category_description: string;

  @Column({ default: true })
  is_active: boolean;

  @CreateDateColumn({ type: 'timestamp', select: false })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime', select: false })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true, select: false })
  delete_at: Date;
}
