import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Marketer } from './marketer.entity';
import { Influencer } from '../influencer/influencer.entity';

@Entity()
export class MarketerActionsUsage {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', default: 0 })
  searches: number;

  @Column({ type: 'int', default: 0 })
  influencer_contactDetails: number;

  @Column({ type: 'int', default: 0 })
  influencer_reports: number;

  @Column({ type: 'int', default: 0 })
  save_influencer_into_bucket_count: number;

  @Column({ type: 'int', default: 0 })
  influencer_basic_profile: number;

  @OneToOne(() => Marketer, (marketer) => marketer.action_usage)
  @JoinColumn()
  marketer: Marketer;

  @Column('json', { nullable: true })
  report_influencer_ids: number[];

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
