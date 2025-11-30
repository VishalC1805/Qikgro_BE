import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { User } from '../user.entity';
import { CampaignReviewDetails } from './campaign_reviewed/campaign_reviewed_details.entity';
import { Influencer } from '../influencer/influencer.entity';
import { Marketer } from '../marketer/marketer.entity';
import { HiringStatus } from './hiring_status.entity';
import { Campaign } from '../marketer/campaign.entity';
import { Addresses } from '../addresses.entity';
import { EmployeeSatisfaction } from '../employeeSatisfaction.entity';
import { Appreciation } from '../appreciation.entity';
import { AdminPermissions } from './permission.entity';
import { Blog } from '../blog.entity';
import { Attendance } from '../attendance.entity';
import { BankDetail } from './bankDetails.entity';
import { MarketerTags } from '../marketerTag.entity';

export enum AdminRoles {
  AM1 = 'AM1',
  AM2 = 'AM2',
  AM3 = 'AM3',
  Employee = 'Employee',
  SUPER_ADMIN = 'SUPER_ADMIN',
}

@Entity()
export class Admin {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 20, unique: true, nullable: true })
  user_name: string;

  @OneToOne(() => User, (user) => user.admin)
  @JoinColumn()
  user: User;

  @Column({ length: 45, nullable: true })
  mobile_no: string;

  @OneToMany(
    () => CampaignReviewDetails,
    (reviewDetails) => reviewDetails.reviewedBy,
  )
  @JoinColumn()
  campaign_reviewed_details: CampaignReviewDetails[];

  @Column({ type: 'enum', enum: AdminRoles })
  admin_role: AdminRoles;

  @OneToMany(() => Influencer, (influencer) => influencer.AM1)
  influencer: Influencer[];

  @OneToMany(() => Marketer, (marketer) => marketer.AM2)
  marketer: Marketer[];

  @OneToMany(() => Campaign, (campaign) => campaign.AM3)
  campaign: Campaign[];

  @OneToMany(() => HiringStatus, (hiring_state) => hiring_state.admin)
  hiring_status: HiringStatus[];

  @OneToMany(() => EmployeeSatisfaction, (satisfaction) => satisfaction.admin)
  @JoinColumn()
  satisfaction: EmployeeSatisfaction[];

  @OneToMany(() => Attendance, (attendance) => attendance.employee)
  @JoinColumn()
  attendance: Attendance[];

  @OneToOne(() => Addresses, { cascade: true })
  @JoinColumn()
  address: Addresses;

  @OneToMany(() => Appreciation, (appreciation) => appreciation.appreciate_by)
  @JoinColumn()
  sentAppreciations: Appreciation[];

  @OneToMany(() => Appreciation, (appreciation) => appreciation.appreciate_to)
  @JoinColumn()
  receivedAppreciations: Appreciation[];

  @OneToMany(() => AdminPermissions, (adminPermission) => adminPermission.admin)
  @JoinColumn()
  permissions: AdminPermissions[];

  @OneToMany(() => Blog, (blog) => blog.postedBy)
  @JoinColumn()
  blogs: Blog[];

  @OneToOne(() => BankDetail, (bankDetails) => bankDetails.admin)
  @JoinColumn()
  bankDetail: BankDetail;

  @OneToMany(() => MarketerTags, (assign_tag) => assign_tag.assign_by)
  @JoinColumn()
  marketerTag: MarketerTags[];

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
