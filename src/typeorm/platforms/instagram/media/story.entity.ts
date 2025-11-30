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
  name: 'ig_story',
})
export class IgStory {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(
    () => InstagramBasic,
    (instagram_basic) => instagram_basic.ig_stories,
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
  follows: number;

  @Column({ default: null, nullable: true })
  profile_visits: number;

  @Column({ default: null, nullable: true })
  share: number;

  @Column({ default: null, nullable: true })
  total_interactions: number;

  @Column({ default: null, nullable: true })
  replies: number;

  @Column({ default: null, nullable: true })
  reach: number;

  @Column({ default: true })
  is_active: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
