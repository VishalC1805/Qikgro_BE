import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { privateDecrypt } from 'crypto';
import { createInfluencerAuthDto } from 'src/social-auth/dtos/createInfluencerAuth.dto';
import { createInfluencerInstagramProfileDto } from 'src/social-auth/dtos/createInfluencerProfileData.dto';
import { CountryDemography } from 'src/typeorm/audience_countryDemography.entity';
import { AudienceDemography } from 'src/typeorm/audience_demography.entity';
import { LocationDemography } from 'src/typeorm/audience_location_demography.entity';
import { Influencer } from 'src/typeorm/influencer/influencer.entity';
import { InstagramAccountDemographyInsights } from 'src/typeorm/platforms/instagram/instagramAudienceDemography.entity';
import { Instagram_auth } from 'src/typeorm/platforms/instagram/instagramAuth.entity';
import { InstagramBasic } from 'src/typeorm/platforms/instagram/instagramBasic.entity';
import { InstagramProfileInsight } from 'src/typeorm/platforms/instagram/instagramProfileInsights.entity';
import { findEngagementRateForDailyInsights } from 'src/utils/helpers/findEngagementRate';
import { Repository } from 'typeorm';

@Injectable()
export class InstagramAuthService {
  constructor(
    @InjectRepository(InstagramBasic)
    private readonly instagramBasicRepository: Repository<InstagramBasic>,
    @InjectRepository(Instagram_auth)
    private readonly instagramAuthRepository: Repository<Instagram_auth>,
    @InjectRepository(Influencer)
    private readonly influencerRepository: Repository<Influencer>,
    @InjectRepository(InstagramProfileInsight)
    private readonly instagramProfileInsightRepository: Repository<InstagramProfileInsight>,
    @InjectRepository(AudienceDemography)
    private readonly audienceDemographyRepository: Repository<AudienceDemography>,
    @InjectRepository(LocationDemography)
    private readonly locationDemographyRepository: Repository<LocationDemography>,
    @InjectRepository(CountryDemography)
    private readonly countryDemographyRepository: Repository<CountryDemography>,
    @InjectRepository(InstagramAccountDemographyInsights)
    private readonly instagramAccountInsightsRepository: Repository<InstagramAccountDemographyInsights>,
  ) {}

  /**
   * getUsers
   * this is for getting all users  objects
   * @returns
   */
  async getAllInstagramAllData() {
    return await this.instagramBasicRepository.find();
  }

  async findInfluencerByUserId(id: number) {
    const influencer = await this.influencerRepository.findOne({
      where: { user: { id } },
    });
    return influencer;
  }

  async findAuthData(id: number) {
    return await this.instagramAuthRepository.find({ where: { id } });
  }

  async findIgProfileWithAuthId(id: number) {
    return await this.instagramBasicRepository.findOne({
      where: { instagram_auth_details: { id } },
    });
  }

  async createAuthDataForInstagram(
    createInfluencerAuthDto: createInfluencerAuthDto,
    influencer: Influencer,
  ) {
    const authWithUser = this.instagramAuthRepository.create({
      ...createInfluencerAuthDto,
      influencer,
    });
    return await this.instagramAuthRepository.save(authWithUser);
  }

  async updateAuthDataForInstagram(
    access_token: string,
    display_name: string,
    auth_id: number,
  ) {
    return await this.instagramAuthRepository.update(auth_id, {
      is_active: true,
      access_token,
      display_name,
    });
  }

  async saveInstagramProfile(
    InstagramProfile: createInfluencerInstagramProfileDto,
    influencer: Influencer,
    savedAuthData: Instagram_auth,
  ) {
    const createInstagramProfile = this.instagramBasicRepository.create({
      ...InstagramProfile,
      influencer,
      instagram_auth_details: savedAuthData,
    });
    return await this.instagramBasicRepository.save(createInstagramProfile);
  }

  async saveBasicIdIntoAuthData(id: number, ig_basic: InstagramBasic) {
    return await this.instagramAuthRepository.update(id, {
      instagram_details: ig_basic,
    });
  }

  async updateInstagramProfile(
    InstagramProfile: createInfluencerInstagramProfileDto,
    authId: number,
  ) {
    const basicProfile = await this.findIgProfileWithAuthId(authId);

    return await this.instagramBasicRepository.update(basicProfile.id, {
      ...InstagramProfile,
    });
  }

  async findExistAuthProfile(influencerId: number, profileId: string) {
    const authData = await this.instagramAuthRepository.findOne({
      where: {
        influencer: { id: influencerId },
        profile_id: profileId,
      },
    });
    return authData;
  }

  async saveInstagramDemographyData(
    userProfileDemography,
    instagramBasic: InstagramBasic,
  ) {
    const {
      ageAndGenderDemographies,
      sumOfAudience,
      cityDemography,
      countryDemography,
    } = userProfileDemography;
    const createAgeAndGenderDemography =
      this.audienceDemographyRepository.create({
        ...ageAndGenderDemographies,
        male: sumOfAudience.totalMale,
        female: sumOfAudience.totalFemale,
        other: sumOfAudience.totalOther,
      });
    const savedAudienceDemography: any =
      await this.audienceDemographyRepository.save({
        ...createAgeAndGenderDemography,
      });

    const createCityDemography = cityDemography.map((city) =>
      this.locationDemographyRepository.create(city),
    );
    const savedLocationData = await this.locationDemographyRepository.save(
      createCityDemography,
    );
    const CreateCountryDemography = countryDemography.map((country) =>
      this.countryDemographyRepository.create(country),
    );
    const savedCountryDemography = await this.countryDemographyRepository.save(
      CreateCountryDemography,
    );
    const audienceDemography = await this.audienceDemographyRepository.findOne({
      where: { id: savedAudienceDemography.id },
    });
    const createInstagramAccountInsights =
      this.instagramAccountInsightsRepository.create({
        instagram_basic: instagramBasic,
        locations: savedLocationData,
        audience: audienceDemography,
        country: savedCountryDemography,
      });
    return await this.instagramAccountInsightsRepository.save(
      createInstagramAccountInsights,
    );
  }

  // async updateInstagramDemographyData() {}

  async createInstagramProfileInsights(
    instagramProfileInsights: {
      endTime: Date;
      impressions: number;
      reach: number;
      follower_count: number;
      profile_views: number;
    }[],
    instagramProfile: string,
  ) {
    const instagramBasic = await this.instagramBasicRepository.findOne({
      where: {
        instagram_user_id: instagramProfile,
      },
    });

    console.log(instagramBasic.followers);
    const oldInstagramInsights =
      await this.instagramProfileInsightRepository.findOne({
        where: { instagram_profile: { instagram_user_id: instagramProfile } },
        order: {
          endTime: 'DESC',
        },
      });
    if (oldInstagramInsights) {
      const oldEndTime = new Date(oldInstagramInsights.endTime);
      const oldDate = new Date(
        oldEndTime.getFullYear(),
        oldEndTime.getMonth(),
        oldEndTime.getDate(),
      );

      const createProfileInsight = instagramProfileInsights
        .map((insight) => {
          const insightEndTime = new Date(insight.endTime);
          const insightDate = new Date(
            insightEndTime.getFullYear(),
            insightEndTime.getMonth(),
            insightEndTime.getDate(),
          );
          if (insightDate <= oldDate) {
            return;
          } else {
            return insight;
          }
        })
        .filter((element) => element !== undefined);
      if (createProfileInsight.length > 0) {
        const createProfileInsights = createProfileInsight.map((insight) =>
          this.instagramProfileInsightRepository.create({
            ...insight,
            engagement_rate: findEngagementRateForDailyInsights(
              insight,
              instagramBasic.followers,
            ),
            instagram_profile: instagramBasic,
          }),
        );
        return await this.instagramProfileInsightRepository.save(
          createProfileInsight,
        );
      }
    } else {
      console.log('instagramProfileInsights', instagramProfileInsights);
      const createProfileInsight = instagramProfileInsights.map((insight) =>
        this.instagramProfileInsightRepository.create({
          ...insight,
          engagement_rate: findEngagementRateForDailyInsights(
            insight,
            instagramBasic.followers,
          ),
          instagram_profile: instagramBasic,
        }),
      );
      return await this.instagramProfileInsightRepository.save(
        createProfileInsight,
      );
    }
  }

  // async updateMonthlyProfileData() {
  //   const
  // }
}
