import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../user.entity';

export enum TransactionDirection {
  RECEIVED = 'received',
  SENT = 'sent',
}

@Entity()
export class Transactions {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 36 })
  payment_id: string;

  @Column({ length: 72 }) //
  payment_signature: string;

  @Column({ nullable: true })
  amount: number;

  @Column({ nullable: true, length: 32 })
  currency: string;

  @Column({ nullable: true })
  status: string;

  @Column({ nullable: true })
  order_id: string;

  @Column({ nullable: true })
  invoice_id: string;

  @Column({ nullable: true })
  invoice_file: string;

  @Column({ nullable: true })
  paymentCreated_at: number;

  @Column({ nullable: true })
  transactionType: string;

  @Column({ nullable: true, length: 48 })
  method: string;

  @Column({ nullable: true, length: 72 })
  email: string;

  @Column({ nullable: true, length: 16 })
  contactNumber: string;

  @Column({ nullable: true })
  token_id: string;

  @Column({
    type: 'enum',
    enum: TransactionDirection,
  })
  transactionDirection: TransactionDirection;

  @ManyToOne(() => User, (user) => user.transactions)
  user: User;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;
}
