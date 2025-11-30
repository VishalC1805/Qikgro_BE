import {
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  JoinColumn,
  OneToOne,
  ManyToMany,
  ManyToOne,
  JoinTable,
} from 'typeorm';

import { Marketer } from './marketer.entity';
import { Influencer } from '../influencer/influencer.entity';

@Entity()
export class SavedInfluencers {
  @PrimaryGeneratedColumn()
  id: number;

  @OneToOne(() => Marketer, (marketer) => marketer.saved_influencer)
  @JoinColumn()
  marketer: Marketer;

  @ManyToMany(() => Influencer)
  @JoinTable()
  influencers: Influencer[];

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
