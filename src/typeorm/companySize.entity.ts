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
import { Brand } from './brand.entity';
import { Admin } from './admin/admin.entity';

export enum CompanySizeEnum {
  small = 'Small',
  big = 'big',
}
@Entity()
export class CompanySize {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: CompanySizeEnum })
  company_size: CompanySizeEnum;

  @OneToOne(() => Brand, (brand) => brand.brandSize)
  @JoinColumn()
  brand: Brand;

  @ManyToOne(() => Admin, (admin) => admin.id)
  @JoinColumn()
  sizeAssignBy: Admin;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
