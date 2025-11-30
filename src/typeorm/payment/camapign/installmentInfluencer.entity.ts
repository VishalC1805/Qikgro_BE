import { Influencer } from 'src/typeorm/influencer/influencer.entity';
import { Campaign } from 'src/typeorm/marketer/campaign.entity';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class CampaignPaymentInfluencerInstallment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  total_amount: number;

  @Column({ nullable: true })
  total_payable_amount: number;

  @Column({ nullable: true })
  first_instalment: number;

  @Column({ nullable: true })
  second_instalment: number;

  @Column()
  first_installment_date: Date;

  @Column()
  second_installment_date: Date;

  @Column({ default: false })
  is_first_installment_paid: boolean;

  @Column({ default: false })
  is_second_installment_paid: boolean;

  @ManyToOne(() => Campaign)
  @JoinColumn()
  campaign: Campaign;

  @ManyToOne(() => Influencer)
  @JoinColumn()
  influencer: Influencer;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
