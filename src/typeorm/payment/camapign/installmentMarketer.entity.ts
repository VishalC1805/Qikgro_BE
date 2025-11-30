import { Campaign } from 'src/typeorm/marketer/campaign.entity';
import { Marketer } from 'src/typeorm/marketer/marketer.entity';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class CampaignPaymentMarketerInstalment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  total_payable_amount: number;

  @Column()
  total_amount: number;

  @Column({ type: 'decimal', precision: 5, scale: 4 })
  tds: number;

  @Column({ type: 'decimal', precision: 5, scale: 4 })
  gst: number;

  @Column({ type: 'decimal', precision: 5, scale: 4 })
  sgst: number;

  @Column({ nullable: true })
  first_instalment: number;

  @Column({ nullable: true })
  second_instalment: number;

  @Column()
  first_instalment_date: Date;

  @Column()
  second_instalment_date: Date;

  @Column({ default: false })
  is_first_instalment_paid: boolean;

  @Column({ default: false })
  is_second_instalment_paid: boolean;

  @OneToOne(() => Campaign)
  @JoinColumn()
  campaign: Campaign;

  @ManyToOne(() => Marketer)
  @JoinColumn()
  marketer: Marketer;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
