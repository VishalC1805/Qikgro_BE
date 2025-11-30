import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  AfterLoad,
  OneToOne,
} from 'typeorm';
import { CampaignProduct } from './marketer/campaignProduct.entity';
import { User } from './user.entity';
import { Marketer } from './marketer/marketer.entity';
import { getProfileImagesUrl } from 'src/utils/helpers/getImageUrl.utils';
import { Blog } from './blog.entity';
import {
  CampaignDeliverableContentStatus,
  campaignDeliverablesStatusEnum,
} from './campaignDeliverableStatus.entity';
import { FeatureNews } from './featureNews.entity';

@Entity()
export class ImagesPicture {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 1000 })
  img_name: string;

  @Column({ length: 10000, nullable: true })
  img_url: string;

  @ManyToOne(() => User, (user) => user.profile_picture)
  @JoinColumn()
  userProfile: User;

  @ManyToOne(() => CampaignProduct, (product) => product.product_images)
  @JoinColumn()
  campaignProduct: CampaignProduct;

  @OneToOne(() => Marketer, (marketer) => marketer.company_logo)
  @JoinColumn()
  marketerLogo: Marketer;

  @ManyToOne(() => Blog, (blog) => blog.contentImages)
  @JoinColumn()
  blogContent: Blog;

  @OneToOne(() => Blog, (blog) => blog.picture)
  @JoinColumn()
  blogPicture: Blog;

  @OneToOne(() => FeatureNews, (featureNews) => featureNews.picture)
  @JoinColumn()
  feature_news: FeatureNews;

  @OneToOne(
    () => CampaignDeliverableContentStatus,
    (contentStatus) => contentStatus.content,
  )
  @JoinColumn()
  contentDeliverable: CampaignDeliverableContentStatus;

  @Column({ default: false })
  is_active: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
/*   @AfterLoad()
  async loadUrl() {
    this.img_url = await getProfileImagesUrl(this.img_name);
  } */
