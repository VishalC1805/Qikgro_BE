import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Influencer } from '../../influencer/influencer.entity';
import { InstagramBasic } from './instagramBasic.entity';

@Entity({ name: 'instagram_auth' })
export class Instagram_auth {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Influencer, (influencer) => influencer.instagram_auth_ids)
  @JoinColumn()
  influencer: Influencer;

  @OneToOne(() => InstagramBasic)
  @JoinColumn()
  instagram_details: InstagramBasic;

  @Column({ length: 1000 })
  access_token: string;

  @Column({ length: 128 })
  profile_id: string;

  @Column({ length: 128 })
  display_name: string;

  @Column({ default: true })
  is_active: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
