import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';

@Entity()
export class Roles {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 30 })
  role: string;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;
}
