import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  JoinColumn,
  ManyToOne,
  OneToOne,
} from 'typeorm';
import { Influencer } from './influencer/influencer.entity';

@Entity()
export class Addresses {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 30 })
  house_no: string;

  @Column({ length: 100 })
  street: string;

  @Column({ length: 200 })
  landmark: string;

  @Column({ length: 50 })
  city: string;

  @Column({ length: 50 })
  state: string;

  @Column({ length: 6 })
  pin_code: string;

  @Column({ length: 13, nullable: true })
  mobile_no: string;

  @Column({ length: 64 })
  full_name: string;

  @OneToOne(() => Influencer, (influencer) => influencer.addresses)
  influencer: Influencer;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
