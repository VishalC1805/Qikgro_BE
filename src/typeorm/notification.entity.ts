import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ImagesPicture } from './imagesPicture.entity';
import { User } from './user.entity';

export enum NotificationStatus {
  INFO = 'info',
  DANGER = 'danger',
  SUCCESS = 'success',
}

@Entity()
export class NotificationMessage {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ default: false })
  is_read: boolean;

  @Column({
    type: 'enum',
    enum: NotificationStatus,
    default: NotificationStatus.SUCCESS,
  })
  notificationStatus: NotificationStatus;

  @Column({ length: 40 })
  notificationBy: string;

  @Column({ length: 40 })
  notificationHeading: string;

  @Column('text')
  notificationDescription: string;

  @ManyToOne(() => ImagesPicture, { cascade: true })
  @JoinColumn()
  notificationPicture: ImagesPicture;

  @ManyToMany(() => User, (user) => user.notifications)
  @JoinTable()
  notificationFor: User[];

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
