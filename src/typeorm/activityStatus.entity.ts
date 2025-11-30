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
import { Attendance } from './attendance.entity';

export enum ActivityType {
  ACTIVE = 'ACTIVE',
  MEETING = 'MEETING',
  BREAK = 'BREAK',
  TRAINING = 'TRAINING',
  LUNCH = 'LUNCH',
  OFFLINE = 'OFFLINE',
}

@Entity()
export class ActivityStatus {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'enum',
    enum: ActivityType,
  })
  activity_type: ActivityType;

  @Column()
  activity_start: Date;

  @Column({ nullable: true })
  activity_end: Date;

  @ManyToOne(() => Attendance, (attendance) => attendance.activity_status)
  @JoinColumn()
  attendance: Attendance;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
