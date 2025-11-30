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

@Entity('appreciation')
export class Appreciation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 512 })
  appreciate_message: string;

  @ManyToOne(() => Admin, (admin) => admin.sentAppreciations)
  @JoinColumn()
  appreciate_by: Admin;

  @ManyToOne(() => Admin, (admin) => admin.receivedAppreciations)
  @JoinColumn()
  appreciate_to: Admin;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
