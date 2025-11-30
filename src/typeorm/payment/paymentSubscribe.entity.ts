import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Marketer } from '../marketer/marketer.entity';

@Entity()
export class SubscriptionPaymentDetails {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 72, nullable: true })
  subscription_id: string;

  @Column({ length: 72, nullable: true })
  payment_id: string;

  @Column({ length: 72, nullable: true })
  payment_signature: string;

  @Column({ length: 72, nullable: true })
  plan_id: string;

  @Column({ length: 72, nullable: true })
  status: string;

  @Column({ nullable: true })
  current_start: number;

  @Column({ nullable: true })
  current_end: number;

  @Column({ nullable: true })
  charge_at: number;

  @Column({ nullable: true })
  subscription_start: number;

  @Column({ nullable: true })
  subscription_end: number;

  @Column({ nullable: true })
  paid_count: number;

  @Column({ length: 32 })
  short_url: string;

  @Column({ default: false })
  is_active: boolean;

  @ManyToOne(() => Marketer, (marketer) => marketer.subscriptionPayment)
  @JoinColumn()
  marketer: Marketer;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;
}
