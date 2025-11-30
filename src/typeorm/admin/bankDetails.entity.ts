import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Admin } from './admin.entity';
import { Influencer } from '../influencer/influencer.entity';

@Entity()
export class BankDetail {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 16, default: null })
  account_number: string;

  @Column({ length: 10, default: null })
  pan_number: string;

  @Column({ length: 11, default: null })
  ifsc: string;

  @OneToOne(() => Admin, (admin) => admin.bankDetail)
  @JoinColumn()
  admin: Admin;

  @OneToOne(() => Influencer, (influencer) => influencer.bank_detail)
  @JoinColumn()
  influencer: Influencer;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
