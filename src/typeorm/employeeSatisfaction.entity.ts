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
import { Admin } from './admin/admin.entity';

export enum SatisfactionScore {
  Good = 'Good',
  Not_So_Good = 'Not_So_Good',
  Excited = 'Excited',
}

@Entity()
export class EmployeeSatisfaction {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: SatisfactionScore })
  satisfaction_score: SatisfactionScore;

  @ManyToOne(() => Admin, (admin) => admin.satisfaction)
  @JoinColumn()
  admin: Admin;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
