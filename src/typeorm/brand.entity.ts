import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  OneToOne,
  JoinColumn,
  ManyToOne,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';
import { Marketer } from './marketer/marketer.entity';
import { NichesCategories } from './niches_categories.entity';
import { CompanySize } from './companySize.entity';

@Entity()
export class Brand {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 256 })
  brand_name: string;

  @Column({ length: 500 })
  brand_website: string;

  @Column({ length: 128 })
  instagram_handle: string;

  @Column({ length: 30, nullable: true })
  designation: string;

  @Column({ length: 40, nullable: true })
  industry: string;

  @ManyToOne(() => NichesCategories, (niche) => niche.brands)
  @JoinColumn()
  niche_category: NichesCategories;

  @OneToOne(() => Marketer, (marketer) => marketer.brand_details)
  @JoinColumn()
  marketer: Marketer;

  @OneToOne(() => CompanySize, (size) => size.brand)
  @JoinColumn()
  brandSize: CompanySize;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
