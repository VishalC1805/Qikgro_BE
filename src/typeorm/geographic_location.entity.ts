import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  
  Unique,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Influencer } from './influencer/influencer.entity';
import { Pin_code } from './pinCode.entity';

@Entity()
export class Geographic_location {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 60 })
  location_title: string;

  @Column({ length: 200 })
  location_description: string;

  @Column({ length: 50, default: 'India' })
  country: string;

  @OneToMany(() => Influencer, (influencer) => influencer.city)
  influencer: Influencer[];

  @OneToMany(() => Pin_code, (code) => code.location)
  @JoinColumn()
  pin_codes: Pin_code[];

  @Column({ default: true })
  is_active: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
