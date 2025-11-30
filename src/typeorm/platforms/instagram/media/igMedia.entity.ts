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
import { InstagramBasic } from '../instagramBasic.entity';

@Entity({
  name: 'ig_media',
})
export class IgMedia {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(
    () => InstagramBasic,
    (instagram_basic) => instagram_basic.ig_medias,
  )
  @JoinColumn()
  instagram_profile: InstagramBasic;

  @Column({ length: 56, unique: true })
  media_id: string;

  @Column({ length: 2200, nullable: true })
  caption: string;

  @Column({ default: null, nullable: true })
  comments_count: number;

  @Column({ length: 56 })
  ig_id: string;

  @Column({ nullable: true })
  is_comment_enabled: boolean;

  @Column({ default: null, nullable: true })
  like_count: number;

  @Column({ nullable: true })
  media_type: string;

  @Column({ nullable: true })
  media_product_type: string;

  @Column({ length: 1024, nullable: true })
  media_url: string;

  @Column({ length: 512, nullable: true })
  thumbnail_url: string;

  @Column({ nullable: true })
  pram_link: string;

  @Column({ type: 'datetime' })
  post_at: Date;

  @Column({ nullable: true })
  username: string;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
