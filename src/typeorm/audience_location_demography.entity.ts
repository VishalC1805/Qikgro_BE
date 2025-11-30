import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { InstagramAccountDemographyInsights } from './platforms/instagram/instagramAudienceDemography.entity';

@Entity('location_demography')
export class LocationDemography {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  city: string;

  @Column({ nullable: true })
  state: string;

  @Column({ default: 0 })
  value: number;

  @ManyToOne(
    () => InstagramAccountDemographyInsights,
    (insights) => insights.locations,
  )
  @JoinColumn()
  instagramAccountDemography: InstagramAccountDemographyInsights;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
