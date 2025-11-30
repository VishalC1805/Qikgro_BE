import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ActivityStatus } from './activityStatus.entity';
import { Admin } from './admin/admin.entity';

@Entity()
export class Attendance {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  _in: Date;

  @Column({ nullable: true })
  _out: Date;

  @OneToMany(() => ActivityStatus, (status) => status.attendance)
  @JoinColumn()
  activity_status: ActivityStatus[];

  @ManyToOne(() => Admin, (admin) => admin.attendance)
  @JoinColumn()
  employee: Admin;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
