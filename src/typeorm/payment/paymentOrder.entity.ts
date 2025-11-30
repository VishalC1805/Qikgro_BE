import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity()
export class campaignPaymentDetails {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 36 })
  subscription_id: string;

  @Column({ length: 36 })
  payment_id: string;

  @Column({ length: 72 })
  payment_signature: string;

  @Column({ nullable: true })
  status: string;

  @Column({ nullable: true })
  order_id: string;

  @Column({ nullable: true })
  invoice_id: string;

  @Column({ nullable: true })
  amount: number;

  @Column({ nullable: true })
  paymentCreate_at: number;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;
}
