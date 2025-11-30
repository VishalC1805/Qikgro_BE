import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';

@Entity('audience_demography')
export class AudienceDemography {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ default: 0 })
  male: number;

  @Column({ default: 0 })
  female: number;

  @Column({ default: 0 })
  other: number;

  @Column({ default: 0 })
  'female_<13': number;

  @Column({ default: 0 })
  'female_13-17': number;

  @Column({ default: 0 })
  'female_18-24': number;

  @Column({ default: 0 })
  'female_25-34': number;

  @Column({ default: 0 })
  'female_35-44': number;

  @Column({ default: 0 })
  'female_45-54': number;

  @Column({ default: 0 })
  'female_55-64': number;

  @Column({ default: 0 })
  'female_65+': number;

  @Column({ default: 0 })
  'male_<13': number;

  @Column({ default: 0 })
  'male_13-17': number;

  @Column({ default: 0 })
  'male_18-24': number;

  @Column({ default: 0 })
  'male_25-34': number;

  @Column({ default: 0 })
  'male_35-44': number;

  @Column({ default: 0 })
  'male_45-54': number;

  @Column({ default: 0 })
  'male_55-64': number;

  @Column({ default: 0 })
  'male_65+': number;

  @Column({ default: 0 })
  'other_<13': number;

  @Column({ default: 0 })
  'other_13-17': number;

  @Column({ default: 0 })
  'other_18-24': number;

  @Column({ default: 0 })
  'other_25-34': number;

  @Column({ default: 0 })
  'other_35-44': number;

  @Column({ default: 0 })
  'other_45-54': number;

  @Column({ default: 0 })
  'other_55-64': number;

  @Column({ default: 0 })
  'other_65+': number;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
