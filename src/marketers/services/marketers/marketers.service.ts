import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UpdateBrandData } from 'src/marketers/dtos/createBrandDataDto';
import { CreateMarketerDto } from 'src/marketers/dtos/createMarketerDto';
import { Brand } from 'src/typeorm/brand.entity';
import { Geographic_location } from 'src/typeorm/geographic_location.entity';
import { ImagesPicture } from 'src/typeorm/imagesPicture.entity';
import { Influencer } from 'src/typeorm/influencer/influencer.entity';
import { Marketer } from 'src/typeorm/marketer/marketer.entity';
import { SavedInfluencers } from 'src/typeorm/marketer/savedInfluencers.entity';
import { NichesCategories } from 'src/typeorm/niches_categories.entity';
import { User } from 'src/typeorm/user.entity';
import { getProfileImagesUrl } from 'src/utils/helpers/getImageUrl.utils';
import { removeTimestampWithoutNull } from 'src/utils/helpers/removeTimeStamp';
import { Repository } from 'typeorm';

@Injectable()
export class MarketersService {
  constructor(
    @InjectRepository(Marketer)
    private readonly marketerRepository: Repository<Marketer>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(ImagesPicture)
    private readonly imagesRepository: Repository<ImagesPicture>,

    @InjectRepository(Brand)
    private readonly brandRepository: Repository<Brand>,

    @InjectRepository(NichesCategories)
    private readonly nicheRepository: Repository<NichesCategories>,

    @InjectRepository(Influencer)
    private readonly influencerRepository: Repository<Influencer>,

    @InjectRepository(SavedInfluencers)
    private readonly savedInfluencerRepository: Repository<SavedInfluencers>,

    @InjectRepository(Geographic_location)
    private readonly geographicLocationRepository: Repository<Geographic_location>,
  ) {}

  /**
   * getMarketers
   * this is for getting all users  objects
   * @returns
   */
  async getMarketers() {
    return await this.marketerRepository.find({
      relations: ['user'],
    });
  }

  /**
   * findMarketerById
   * this service is take a argument id find influencer and return
   * @param id
   * @returns
   */
  async findMarketerById(id: number) {
    return await this.marketerRepository.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  async findMarketerByIdWithUser(id: number) {
    return await this.marketerRepository.findOne({ where: { id } });
  }
  /**
   * findMarketerByUserId
   * this service is take a argument user find influencer and return
   * @param id
   * @returns
   */
  async findMarketerByUserId(id: number) {
    return await this.marketerRepository.findOne({
      where: { user: { id } },
      relations: ['user'],
    });
  }

  async findMarketerBrandByUserId(id: number) {
    return await this.marketerRepository.findOne({
      where: { user: { id } },
      relations: ['user', 'brand_details'],
    });
  }

  async findBrandByMarketer(marketer_id: number) {
    const brandData = await this.marketerRepository
      .createQueryBuilder('marketer')
      .where('marketer.id = :id', { id: marketer_id })
      .leftJoinAndSelect('marketer.brand_details', 'brand_details')
      .leftJoinAndSelect('marketer.company_logo', 'company_logo')
      .leftJoinAndSelect('brand_details.niche_category', 'niche_category')
      .select([
        'marketer.id',
        'brand_details',
        'company_logo.img_name',
        'niche_category',
      ])
      .getOne();
    return removeTimestampWithoutNull(brandData);
  }

  async createBrandDetails(
    updateBrandData: UpdateBrandData,
    marketer: Marketer,
  ) {
    const {
      niche_category,
      brand_name,
      brand_website,
      instagram_handle,
      designation,
    } = updateBrandData;
    const niche = await this.nicheRepository.findOne({
      where: { id: niche_category },
    });
    const brand = this.brandRepository.create({
      brand_name,
      brand_website,
      instagram_handle,
      designation,
      niche_category: niche,
      marketer: marketer,
    });
    const createdBrand = await this.brandRepository.save(brand);
    const { id } = marketer;
    await this.marketerRepository.update(
      { id },
      { brand_details: createdBrand },
    );
    return 'Brand Created';
  }

  async updateBrandDetails(
    updateBrandData: UpdateBrandData,
    marketer: Marketer,
  ) {
    const { brand_details } = marketer;
    const { id } = brand_details;
    const {
      niche_category,
      brand_name,
      brand_website,
      instagram_handle,
      designation,
    } = updateBrandData;
    const niche = await this.nicheRepository.findOne({
      where: { id: niche_category },
    });
    return await this.brandRepository.update(
      { id },
      {
        brand_name,
        brand_website,
        instagram_handle,
        designation,
        niche_category: niche,
      },
    );
  }
  // async updateNewCampaignToMarketer(id: number, newCampaign) {}

  /**
   * createMarketer
   * this service is create Marketer
   * @param
   * @returns
   */
  async createMarketer(createMarketerDto: CreateMarketerDto, id) {
    const newMarketer = this.marketerRepository.create({
      ...createMarketerDto,
      user: id,
    });
    const marketerWithUser = await this.marketerRepository.save(newMarketer);
    const user = await this.findUserById(id);
    const newUser = await this.userRepository.update(
      { id },
      { marketer: marketerWithUser },
    );

    return newUser;
  }

  async updateMarketerLocation(marketer_id: number, locationId: number) {
    const Location = await this.geographicLocationRepository.findOne({
      where: { id: locationId },
    });

    return await this.marketerRepository.update(
      { id: marketer_id },
      { city: Location },
    );
  }

  async findUserById(id: number) {
    return await this.userRepository.findOne({ where: { id } });
  }

  async uploadCompanyLogo(marketer, profilePictureName) {
    const MarketerLogo = this.imagesRepository.create({
      img_name: profilePictureName,
      marketerLogo: marketer,
      is_active: true,
    });
    const marketer_logo = await this.imagesRepository.save(MarketerLogo);

    const MarketerData = await this.marketerRepository.findOne({
      where: { id: marketer },
      relations: ['company_logo'],
    });

    if (MarketerData) {
      MarketerData.company_logo = marketer_logo;
      const data = await this.marketerRepository.save(MarketerData);
      return data;
    } else {
      throw new NotFoundException('User not found');
    }
  }

  async updateCompanyLogo(
    profilePictureName: string,
    marketerCompanyLogo: ImagesPicture,
  ) {
    return await this.imagesRepository.update(marketerCompanyLogo.id, {
      is_active: true,
      img_name: profilePictureName,
    });
  }

  async getLogoData(id: number) {}

  async findAllInfluencerForMarketplace(
    skip: number,
    limit: number,
    platform?: string,
  ) {
    let userInfluencer = this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.influencer', 'influencer')
      .leftJoinAndSelect(
        'user.profile_picture',
        'profile_picture',
        'profile_picture.is_active = :isProfileActive',
        { isProfileActive: true },
      )
      .leftJoinAndSelect('influencer.niche', 'niches_categories')
      .leftJoinAndSelect(
        'influencer.youtube_channel_ids',
        'youtube_channel_ids',
      )
      .leftJoinAndSelect('influencer.instagram', 'instagram')
      .where('influencer.IsActive = :IsActive', { IsActive: true })
      .skip(skip)
      .take(limit)
      .select([
        'user.id',
        'user.first_name',
        'user.last_name',
        'user.gender',
        'influencer',
        'niches_categories.niche_name',
        'profile_picture.img_name',
        'profile_picture.img_url',
        'youtube_channel_ids.channel_name',
        'youtube_channel_ids.subscriber_count',
        'instagram.username',
      ]);

    const influencer = await userInfluencer.getMany();
    const influencerCount = await userInfluencer.getCount();
    // if (platform) {
    //   userInfluencer = userInfluencer.andWhere('');
    // }
    return { influencer, influencerCount };
  }

  async findInfluencerBasicProfileForMarketer(user_id: number) {
    const userInfluencer = await this.influencerRepository
      .createQueryBuilder('influencer')
      .leftJoinAndSelect('influencer.user', 'user')
      .where('user.id = :user_id', { user_id })
      .leftJoinAndSelect('user.profile_picture', 'profile_picture')
      .leftJoinAndSelect('influencer.niche', 'niche_category')
      .leftJoinAndSelect('influencer.city', 'location')
      .leftJoinAndSelect(
        'influencer.youtube_channel_ids',
        'youtube_channel_ids',
      )
      .leftJoinAndSelect('influencer.instagram', 'instagram')
      .select([
        'influencer.interest',
        'influencer.id',
        'influencer.isActive',
        'influencer.qikgro_score',
        'user.id',
        'user.first_name',
        'user.last_name',
        'user.gender',
        'user.dob',
        'profile_picture',
        'niche_category.niche_name',
        'location.location_title',
        'location.location_description',
        'location.country',
        'youtube_channel_ids',
        'instagram.id',
        'instagram.biography',
        'instagram.followers',
        'instagram.followersGrowth',
        'instagram.following',
        'instagram.followingGrowth',
        'instagram.engagement_rate',
        'instagram.engagement_growth',
        'instagram.profile_picture_url',
        'instagram.instagram_name',
        'instagram.username',
      ])
      .getOne();
    return userInfluencer;
  }

  async findInfluencerWithIdForMarketplace(userId: number) {
    const userInfluencer = await this.userRepository
      .createQueryBuilder('user')
      .where('user.id = :id', { id: userId })
      .leftJoinAndSelect('user.influencer', 'influencer')
      .leftJoinAndSelect('user.profile_picture', 'profile_picture')
      .leftJoinAndSelect('influencer.niche', 'niches_categories')
      .leftJoinAndSelect('influencer.city', 'city')
      .leftJoinAndSelect(
        'influencer.youtube_channel_ids',
        'youtube_channel_ids',
        'youtube_channel_ids.is_active = :isYoutubeChannelActive',
        { isYoutubeChannelActive: true },
      )
      .leftJoinAndSelect(
        'youtube_channel_ids.videos_details',
        'videos_details',
        'videos_details.is_active = isActive',
        { isActive: false },
      )
      .leftJoinAndSelect('influencer.instagram', 'instagram')
      .andWhere('influencer.IsActive = :isActive', { isActive: true })
      .select([
        'user.id',
        'user.first_name',
        'user.last_name',
        'user.gender',
        'user.dob',
        'influencer',
        'instagram',
        'niches_categories.niche_name',
        'niches_categories.id',
        'city.location_title',
        'city.location_description',
        'city.country',
        'profile_picture.id',
        'profile_picture.img_name',
        'profile_picture.img_url',
        'youtube_channel_ids',
        'videos_details',
      ])
      .getOne();
    return userInfluencer;
  }

  async getMarketerAllSavedInfluencer(id: number) {
    const allSavedInfluencer = await this.savedInfluencerRepository
      .createQueryBuilder('savedInfluencer')
      .leftJoinAndSelect('savedInfluencer.marketer', 'marketer')
      .where('marketer.id =:id', { id: id })
      .leftJoinAndSelect('savedInfluencer.influencers', 'influencers')
      .leftJoinAndSelect('influencers.niche', 'niches_categories')
      .leftJoinAndSelect('influencers.user', 'user')
      .leftJoinAndSelect(
        'user.profile_picture',
        'profile_picture',
        'profile_picture.is_active = :isProfileActive',
        { isProfileActive: true },
      )
      .select([
        'user.first_name',
        'user.last_name',
        'user.id',
        'user.gender',
        'profile_picture',
        'influencers.id',
        'savedInfluencer.id',
        'niches_categories.niche_name',
      ])
      .getOne();
    return allSavedInfluencer;
  }

  async saveInfluencerToFavorites(
    marketer: Marketer,
    influencer: Influencer,
    remove: boolean,
  ) {
    const UserWithMarketerList = await this.savedInfluencerRepository.findOne({
      where: {
        marketer: { id: marketer.id },
        influencers: { id: influencer.id },
      },
      relations: ['influencers', 'marketer'],
    });

    if (UserWithMarketerList) {
      if (!remove) {
        return { statusCode: 409, message: 'Influencer already Exist' };
      }
    }

    if (!UserWithMarketerList) {
      if (remove) {
        return {
          statusCode: 409,
          message: 'Influencer is Not Exist in your SavedList',
        };
      }
    }

    const savedList = await this.savedInfluencerRepository.findOne({
      where: { marketer: { id: marketer.id } },
      relations: ['influencers', 'marketer'],
    });
    if (savedList) {
      if (remove) {
        savedList.influencers = savedList.influencers.filter(
          (i) => i.id !== influencer.id,
        );
      } else {
        const isInList = savedList.influencers.some(
          (i) => i.id === influencer.id,
        );
        if (!isInList) {
          savedList.influencers.push(influencer);
        }
      }
      const savedInfluencerSave = await this.savedInfluencerRepository.save(
        savedList,
      );

      return {
        statusCode: 200,
        message: remove ? 'Influencer Removed' : 'Influencer Saved',
      };
    } else {
      const savedInfluencerCreate = this.savedInfluencerRepository.create({
        marketer,
        influencers: [influencer],
      });
      await this.savedInfluencerRepository.save(savedInfluencerCreate);
      return { statusCode: 200, message: 'Influencer Saved' };
    }
  }

  async allSavedListByMarketer(marketer: Marketer) {
    return await this.savedInfluencerRepository.findOne({
      where: { marketer: { id: marketer.id } },
      relations: ['influencers', 'marketer'],
    });
  }

  async findMarketerBrandImage(marketer_id: number) {
    return await this.imagesRepository.findOne({
      where: { marketerLogo: { id: marketer_id } },
    });
  }

  async findMarketerFullDetail(user_id: number) {
    const user = await this.userRepository
      .createQueryBuilder('user')
      .where('user.id = :user_id', { user_id })
      .leftJoinAndSelect('user.profile_picture', 'profile_picture')
      .leftJoinAndSelect('user.marketer', 'marketer')
      .leftJoinAndSelect('marketer.brand_details', 'brand')
      .leftJoinAndSelect('brand.niche_category', 'niche_category')
      .leftJoinAndSelect('marketer.city', 'city')
      .leftJoinAndSelect('marketer.company_logo', 'logo')
      .getOne();
    return this.calculateMarketerProfileCompletion(user);
  }
  calculateMarketerProfileCompletion(profile): number {
    let totalFields = 16;
    let filledFields = 0;

    // Count main profile fields
    const mainProfileFields = [
      'first_name',
      'last_name',
      'contact_number',
      'gender',
      'dob',
      'profile_picture',
    ];
    mainProfileFields.forEach((field) => {
      if (profile[field]) {
        filledFields++;
      }
    });
    if (profile.profile_picture && profile.profile_picture.length > 0) {
      filledFields++;
    }
    if (profile.marketer) {
      const marketerFields = ['work_at', 'city', 'company_logo'];
      marketerFields.forEach((field) => {
        if (profile.influencer[field]) {
          filledFields++;
        }
      });
    }
    if (profile.marketer && profile.marketer.brand_details) {
      const marketerFields = [
        'brand_name',
        'brand_website',
        'instagram_handle',
        'niche_category',
        'designation',
        'industry',
      ];

      marketerFields.forEach((field) => {
        if (profile.marketer.brand_details[field]) {
          filledFields++;
        }
      });
    }
    const completionPercentage = ((filledFields / totalFields) * 100).toFixed(
      2,
    );
    return parseFloat(completionPercentage);
  }
}
