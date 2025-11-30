import { Influencer } from 'src/typeorm/influencer/influencer.entity';
import {
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { InstagramBasic } from './instagramBasic.entity';
import { LocationDemography } from 'src/typeorm/audience_location_demography.entity';
import { AudienceDemography } from 'src/typeorm/audience_demography.entity';
import { CountryDemography } from 'src/typeorm/audience_countryDemography.entity';

@Entity({ name: 'instagram_account_demography_insights' })
export class InstagramAccountDemographyInsights {
  @PrimaryGeneratedColumn()
  id: number;

  @OneToOne(() => InstagramBasic, (instagram) => instagram.instagramInsight)
  instagram_basic: InstagramBasic;

  @OneToMany(
    () => LocationDemography,
    (location) => location.instagramAccountDemography,
  )
  locations: LocationDemography[];

  @OneToOne(() => AudienceDemography, (audience) => audience.id)
  @JoinColumn()
  audience: AudienceDemography;

  @OneToMany(
    () => CountryDemography,
    (country) => country.instagramAccountDemography,
  )
  country: CountryDemography[];

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
