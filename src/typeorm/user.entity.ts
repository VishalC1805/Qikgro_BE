import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
  JoinColumn,
  OneToOne,
  ManyToMany,
} from 'typeorm';
import { Influencer } from './influencer/influencer.entity';
import { Marketer } from './marketer/marketer.entity';
import { Admin } from './admin/admin.entity';
import { ImagesPicture } from './imagesPicture.entity';
import { Review } from './review.entity';
import { NotificationMessage } from './notification.entity';
import { Transactions } from './payment/transaction.entity';

enum Gender {
  Male = 'M',
  Female = 'F',
  Others = 'O',
}

export enum Roles {
  Influencer = 'Influencer',
  Marketer = 'Marketer',
  Admin = 'Admin',
}

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 32 })
  first_name: string;

  @Column({ length: 32, nullable: true })
  last_name: string;

  @Column({ length: 100, unique: true })
  email: string;

  @Column({ length: 60, name: 'user_password', select: false })
  user_password: string;

  @Column({ length: 20, nullable: true })
  contact_number: string;

  @Column({ type: 'enum', enum: Gender, nullable: true })
  gender: Gender;

  @Column({ type: 'date', nullable: true })
  dob: Date;

  @Column({ type: 'enum', enum: Roles })
  role: Roles;

  @OneToOne(() => Influencer, (influencer) => influencer.user)
  @JoinColumn()
  influencer: Influencer;

  @OneToOne(() => Marketer, (marketer) => marketer.user)
  @JoinColumn()
  marketer: Marketer;

  @OneToOne(() => Admin, (admin) => admin.user)
  @JoinColumn()
  admin: Admin;

  @Column({ nullable: true, select: false })
  otp: string;

  @Column({ nullable: true, select: false })
  otp_timestamp: string;

  @Column({ default: false })
  is_active: boolean;

  @OneToMany(() => ImagesPicture, (image) => image.userProfile)
  @JoinColumn()
  profile_picture: ImagesPicture[];

  @OneToMany(() => Review, (review) => review.reviewed_by)
  @JoinColumn()
  reviews: Review[];

  @OneToMany(() => Review, (review) => review.reviewed_to)
  @JoinColumn()
  reviewers: Review[];

  @ManyToMany(() => NotificationMessage, (notify) => notify.notificationFor)
  notifications: NotificationMessage[];

  @OneToMany(() => Transactions, (transaction) => transaction.user)
  transactions: Transactions[];

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
