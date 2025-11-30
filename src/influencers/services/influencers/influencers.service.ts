import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Exclude } from 'class-transformer';
import { language } from 'googleapis/build/src/apis/language';
import { InfluencerBankDetails } from 'src/influencers/dtos/influencerBankDetails.dto';
import { InstagramPricingDto } from 'src/influencers/dtos/instagramPricing.dto';
import {
  InfluencerAddressDto,
  PersonalDetailsUpdateDto,
} from 'src/influencers/dtos/personalDetailsUpdate.dto';
import { Addresses } from 'src/typeorm/addresses.entity';
import { BankDetail } from 'src/typeorm/admin/bankDetails.entity';
import { FeatureNews } from 'src/typeorm/featureNews.entity';
import { Geographic_location } from 'src/typeorm/geographic_location.entity';
import { Influencer } from 'src/typeorm/influencer/influencer.entity';
import { InfluencerServicePrices } from 'src/typeorm/influencer/influencer_services/influencer_service_prices.entity';
import { InstagramServicePrices } from 'src/typeorm/influencer/influencer_services/instagram_service_price.entity';
import { Languages } from 'src/typeorm/languages.entity';
import { NichesCategories } from 'src/typeorm/niches_categories.entity';
import { Pin_code } from 'src/typeorm/pinCode.entity';
import { InstagramAccountDemographyInsights } from 'src/typeorm/platforms/instagram/instagramAudienceDemography.entity';
import { InstagramBasic } from 'src/typeorm/platforms/instagram/instagramBasic.entity';
import { InstagramProfileInsight } from 'src/typeorm/platforms/instagram/instagramProfileInsights.entity';
import { IgMedia } from 'src/typeorm/platforms/instagram/media/igMedia.entity';
import { Repository } from 'typeorm';

@Injectable()
export class InfluencersService {
  constructor(
    @InjectRepository(Influencer)
    private readonly influencerRepository: Repository<Influencer>,

    @InjectRepository(InstagramBasic)
    private readonly instagramRepository: Repository<InstagramBasic>,

    @InjectRepository(InstagramAccountDemographyInsights)
    private readonly instagramAccountDemographyInsightRepository: Repository<InstagramAccountDemographyInsights>,

    @InjectRepository(Geographic_location)
    private readonly geoGraphic_locationRepository: Repository<Geographic_location>,

    @InjectRepository(NichesCategories)
    private readonly niches_categoriesRepository: Repository<NichesCategories>,

    @InjectRepository(Languages)
    private readonly languagesRepository: Repository<Languages>,

    @InjectRepository(InstagramProfileInsight)
    private readonly instagramProfileInsightRepository: Repository<InstagramProfileInsight>,

    @InjectRepository(IgMedia)
    private readonly igMediaRepository: Repository<IgMedia>,

    @InjectRepository(InstagramServicePrices)
    private readonly instagramServicePricesRepository: Repository<InstagramServicePrices>,

    @InjectRepository(InfluencerServicePrices)
    private readonly influencerServicePricesRepository: Repository<InfluencerServicePrices>,

    @InjectRepository(BankDetail)
    private readonly bankDetailRepository: Repository<BankDetail>,

    @InjectRepository(Pin_code)
    private readonly pinCodeRepository: Repository<Pin_code>,

    @InjectRepository(Addresses)
    private readonly addressRepository: Repository<Addresses>,

    @InjectRepository(FeatureNews)
    private readonly featureNewsRepository: Repository<FeatureNews>,
  ) {}

  /**
   * getInfluencer`
   * this is for getting all influencer   objects
   * @returns
   */
  async getInfluencer() {
    return await this.influencerRepository.find({
      relations: ['users'],
    });
  }

  /**
   * findInfluencerById
   * this service is take a argument id find influencer and return
   * @param id
   * @returns
   */
  async findInfluencerById(id: number) {
    return await this.influencerRepository.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  async findInfluencerByIdWithOutUser(id: number) {
    return await this.influencerRepository.findOne({
      where: { id },
    });
  }

  async findInfluencerByUserId(id: number) {
    return await this.influencerRepository.findOne({
      where: { user: { id } },
    });
  }

  async findInfluencerNicheLocationGenderByUserId(userId: number) {
    const influencer = await this.influencerRepository
      .createQueryBuilder('influencer')
      .leftJoinAndSelect('influencer.city', 'city')
      .leftJoinAndSelect('influencer.niche', 'niche')
      .leftJoinAndSelect('influencer.user', 'influencerUser')
      .where('influencerUser.id =:userId', { userId })
      .select([
        'influencer.id',
        'city.id',
        'niche.id',
        'influencerUser.id',
        'influencerUser.gender',
      ])
      .getOne();
    console.log('infleuncer', influencer);
    return influencer;
  }

  async findFeatureNewsAccordingInfluencer(
    niche?: { id: number },
    city?: { id: number },
    gender?: string,
  ) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    console.log(today);
    const genderString = gender === 'm' ? 'Male' : 'Female';
    let featureNewsQuery = this.featureNewsRepository
      .createQueryBuilder('news')
      .leftJoinAndSelect('news.niches', 'niches')
      .leftJoinAndSelect('news.cities', 'cities')
      .leftJoinAndSelect('news.picture', 'picture')
      .where('news.activeAt <= :today', { today })
      .andWhere('news.endAt >= :today', { today })
      .orWhere('niches.id =:nicheId', {
        nicheId: niche.id,
      })
      .orWhere('cities.id =:cityId', {
        cityId: city.id,
      })
      .orWhere('news.gender =:genderString', { genderString })
      .orderBy('news.position', 'ASC')
      .select([
        'news.id',
        'news.content',
        'news.title',
        'news.gender',
        'news.position',
        'news.audience_Location_type',
        'news.activeAt',
        'news.endAt',
        'niches.id',
        'niches.niche_name',
        'cities.id',
        'cities.location_title',
        'cities.location_description',
        'picture.id',
        'picture.img_url',
        'picture.img_name',
      ]);
    const featureNews = await featureNewsQuery.getMany();
    return featureNews;
  }

  async findInfluencerByUserIdWithUserData(id: number) {
    const influencer = await this.influencerRepository.findOne({
      where: { user: { id } },
      relations: ['user'],
    });

    return influencer;
  }

  async findInstagramByInfluencerId(id: number) {
    return await this.instagramRepository.find({
      where: { influencer: { id } },
    });
  }

  //find
  async findInstagramAccountByUserId(id: number) {
    const influencer = await this.influencerRepository.findOne({
      where: { user: { id } },
    });
    const influencer_Id = influencer.id;
    return await this.instagramRepository.find({
      where: { influencer: { id: influencer_Id } },
    });
  }

  async createInstagramRequest(
    username: string,
    otp: string,
    influencer: Influencer,
  ) {
    const instagramAccount = this.instagramRepository.create({
      username,
      influencer,
    });

    return this.instagramRepository.save(instagramAccount);
  }

  async updatePersonalInformation(
    personalDetailsUpdateDto: PersonalDetailsUpdateDto,
    influencer: Influencer,
  ) {
    const { interest, city, niche, language } = personalDetailsUpdateDto;
    const cityData = await this.geoGraphic_locationRepository.findOne({
      where: {
        id: city,
      },
    });
    const nicheData = await this.niches_categoriesRepository.findOne({
      where: {
        id: niche,
      },
    });
    const languageData = await this.languagesRepository.findOne({
      where: {
        id: language,
      },
    });
    const { id } = influencer;
    return await this.influencerRepository.update(
      { id },
      {
        interest: interest,
        city: cityData,
        niche: nicheData,
        language: languageData,
      },
    );
  }

  async findPersonalDetailsOfInfluencer(id: number) {
    const data = await this.influencerRepository
      .createQueryBuilder('influencer')
      .where('influencer.id = :id', { id })
      .leftJoinAndSelect('influencer.user', 'user')
      .leftJoinAndSelect('influencer.language', 'language')
      .leftJoinAndSelect('influencer.niche', 'niche')
      .leftJoinAndSelect('influencer.city', 'city')
      .leftJoinAndSelect('user.profile_picture', 'profile_picture')
      .select([
        'influencer.id',
        'influencer.interest',
        'city.id',
        'language.id',
        'niche.id',
        'user.id',
        'user.first_name',
        'user.last_name',
        'user.email',
        'user.contact_number',
        'user.dob',
        'user.gender',
        'profile_picture',
      ])
      .getOne();
    return data;
  }

  async findInstagramAccountInsight(instagramBasicId: string) {
    return await this.instagramAccountDemographyInsightRepository
      .createQueryBuilder('insight')
      .leftJoin('insight.instagram_basic', 'instagram_basic')
      .where('instagram_basic.instagram_user_id = :instagramBasicId', {
        instagramBasicId,
      })
      .leftJoinAndSelect('insight.locations', 'locations')
      .orderBy('locations.value', 'DESC')
      .limit(30)
      .leftJoinAndSelect('insight.audience', 'audience')
      .leftJoinAndSelect('insight.country', 'country')
      .select(['insight', 'locations', 'country', 'audience'])
      .getMany();
  }

  async findInstagramProfileMedia(instagramBasicId) {
    return await this.igMediaRepository.find({
      where: {
        instagram_profile: {
          id: instagramBasicId,
        },
      },
      take: 8,
      order: { like_count: 'DESC' },
      select: [
        'id',
        'comments_count',
        'like_count',
        'media_product_type',
        'media_url',
        'pram_link',
        'post_at',
      ],
    });
  }

  async findSimilarAccount(nicheId: number, excludeInfluencerId: number) {
    const influencerData = await this.influencerRepository
      .createQueryBuilder('influencer')
      .leftJoinAndSelect('influencer.user', 'user')
      .where('influencer.nicheId = :nicheId', { nicheId })
      .andWhere('user.id != :excludedId', {
        excludedId: excludeInfluencerId,
      })
      .leftJoinAndSelect(
        'user.profile_picture',
        'profile_picture',
        'profile_picture.is_active = :isProfileActive',
        { isProfileActive: true },
      )
      .select([
        'influencer.id',
        'user.id',
        'user.first_name',
        'user.last_name',
        'profile_picture.img_name',
      ])
      .take(12)
      .getMany();

    return influencerData.map((influencer) => ({
      id: influencer.user.id,
      fullName: `${influencer.user.first_name} ${influencer.user.last_name}`,
      profile_picture: influencer.user.profile_picture[0],
      audience: 39582,
      engagement: '4.5',
    }));
  }

  async findInstagramDaysInsights(influencerId: number) {
    return await this.instagramProfileInsightRepository.find({
      where: {
        instagram_profile: {
          id: influencerId,
        },
      },
      order: { endTime: 'DESC' },
      take: 30,
    });
  }

  async findInfluencerServicePricingByUserId(user_id: number) {
    return await this.influencerRepository.findOne({
      where: { user: { id: user_id } },
      relations: ['influencer_pricing'],
    });
  }

  async initializeEmptyPrice(influencer: Influencer) {
    try {
      const createInfluencerServicePrice =
        this.influencerServicePricesRepository.create({
          influencer,
        });
      const savedInfluencerServicePrice =
        await this.influencerServicePricesRepository.save(
          createInfluencerServicePrice,
        );
      const instagramServicePricing =
        this.instagramServicePricesRepository.create({
          influencerPrices: savedInfluencerServicePrice,
        });
      const savedInstagramServicePricing =
        await this.instagramServicePricesRepository.save(
          instagramServicePricing,
        );

      await this.influencerServicePricesRepository.update(
        { id: savedInfluencerServicePrice.id },
        { instagram_service_price: savedInstagramServicePricing },
      );
      await this.influencerRepository.update(
        { id: influencer.id },
        { influencer_pricing: savedInfluencerServicePrice },
      );
      return savedInstagramServicePricing;
    } catch (error) {
      return false;
    }
  }

  async updateInstagramPricing(
    instagramPricingId: number,
    instagramPricingDto: InstagramPricingDto,
  ) {
    await this.instagramServicePricesRepository.update(
      { id: instagramPricingId },
      { ...instagramPricingDto },
    );
  }

  async findInstagramServicePricingByInfluencerServicePricing(
    influencerServicePrice_id: number,
  ) {
    return await this.influencerServicePricesRepository.findOne({
      where: { id: influencerServicePrice_id },
      relations: ['instagram_service_price'],
    });
  }

  async getAllFromRelationalData() {
    const NichesCategories = await this.niches_categoriesRepository.find({
      where: { is_active: true },
      select: ['id', 'niche_name'],
    });
    const geoLocationPlaces = await this.geoGraphic_locationRepository.find({
      where: { is_active: true },
      select: ['id', 'location_title', 'location_description', 'country'],
    });

    const languages = await this.languagesRepository.find({
      where: { is_active: true },
      select: ['id', 'language_name'],
    });
    return {
      niches_categories: NichesCategories,
      languages: languages,
      geoLocation: geoLocationPlaces,
    };
  }
  async findInstagramPricingByInfluencerPricingId(id: number) {
    const instagramPricing = await this.influencerServicePricesRepository
      .createQueryBuilder('influencerServicePrice')
      .leftJoinAndSelect(
        'influencerServicePrice.instagram_service_price',
        'instagram_service_price',
      )
      .where('influencerServicePrice.id = :id', { id })
      .select([
        'influencerServicePrice.id',
        'instagram_service_price.id',
        'instagram_service_price.sponsored_image_post',
        'instagram_service_price.reels',
        'instagram_service_price.giveaways_and_contests',
        'instagram_service_price.takeover',
        'instagram_service_price.stories_swipe_link',
        'instagram_service_price.stories',
        'instagram_service_price.igtv',
        'instagram_service_price.shout_outs',
        'instagram_service_price.live_streaming',
        'instagram_service_price.affiliate_rates',
      ])
      .getOne();
    return instagramPricing.instagram_service_price;
  }

  async findInfluencerBankDetails(user_id: number) {
    return await this.influencerRepository
      .createQueryBuilder('influencer')
      .leftJoinAndSelect('influencer.user', 'user')
      .where('user.id = :user_id', { user_id })
      .leftJoinAndSelect('influencer.bank_detail', 'bank_detail')
      .getOne();
  }

  async updateInfluencerBankDetail(
    influencerBankDetails: InfluencerBankDetails,
    bankDetailId: number,
  ) {
    return await this.bankDetailRepository.update(
      { id: bankDetailId },
      {
        account_number: influencerBankDetails.account_number,
        pan_number: influencerBankDetails.pan_number,
        ifsc: influencerBankDetails.ifsc,
      },
    );
  }

  async findInfluencerBankDetailsByUserId(user_id: number) {
    return await this.influencerRepository
      .createQueryBuilder('influencer')
      .leftJoinAndSelect('influencer.user', 'user')
      .where('user.id = :user_id', { user_id })
      .leftJoinAndSelect('influencer.bank_detail', 'bank_detail')
      .select([
        'influencer.id',
        'user.id',
        'bank_detail.id',
        'bank_detail.account_number',
        'bank_detail.pan_number',
        'bank_detail.ifsc',
      ])
      .getOne();
  }

  async saveNewBankDetails(
    influencer_id: number,
    influencerBankDetails: InfluencerBankDetails,
  ) {
    const createInfluencerBankDetail = this.bankDetailRepository.create({
      account_number: influencerBankDetails.account_number,
      pan_number: influencerBankDetails.pan_number,
      ifsc: influencerBankDetails.ifsc,
      influencer: { id: influencer_id },
    });
    const saveInfluenceBankDetails = await this.bankDetailRepository.save(
      createInfluencerBankDetail,
    );
    await this.influencerRepository.update(
      { id: influencer_id },
      { bank_detail: saveInfluenceBankDetails },
    );
  }

  calculateInfluencerProfileCompletion(profile): number {
    let totalFields = 25;
    let filledFields = 0;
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
    if (profile.influencer) {
      const influencerFields = [
        'addresses',
        'city',
        'niche',
        'interest',
        'language',
        'platforms',
      ];
      const influencerPricingInstagramFields = [
        'sponsored_image_post',
        'reels',
        'giveaways_and_contests',
        'takeover',
        'stories_swipe_link',
        'stories',
        'igtv',
        'shout_outs',
        'live_streaming',
        'affiliate_rates',
      ];
      //  const influencerPricingYoutubeFields = [''];
      influencerFields.forEach((field) => {
        if (profile.influencer[field]) {
          filledFields++;
        }
      });
      if (
        profile.influencer.influencer_pricing &&
        profile.influencer.influencer_pricing.instagram_service_price !== null
      ) {
        const instagramServicePrice =
          profile.influencer.influencer_pricing.instagram_service_price;
        influencerPricingInstagramFields.forEach((field) => {
          if (instagramServicePrice[field]) {
            filledFields++;
          }
        });
      }
    }
    const completionPercentage = ((filledFields / totalFields) * 100).toFixed(
      2,
    );
    return parseFloat(completionPercentage);
  }

  async findInfluencerFullDetail(user_id: number) {
    const user = await this.influencerRepository
      .createQueryBuilder('influencer')
      .leftJoinAndSelect('influencer.user', 'user')
      .where('user.id = :user_id', { user_id })
      .leftJoinAndSelect('user.profile_picture', 'profile_picture')
      .leftJoinAndSelect('influencer.address', 'address')
      .leftJoinAndSelect('influencer.city', 'city')
      .leftJoinAndSelect('influencer.niche', 'niche')
      .leftJoinAndSelect('influencer.language', 'language')
      .leftJoinAndSelect('influencer.platforms', 'platforms')
      .leftJoinAndSelect('influencer.influencer_pricing', 'influencer_pricing')
      .leftJoinAndSelect(
        'influencer_pricing.instagram_service_price',
        'instagramServicePrice',
      )
      .getOne();
    return this.calculateInfluencerProfileCompletion(user);
  }
  async findGeneralDetailsById(userId: number) {
    return await this.influencerRepository
      .createQueryBuilder('influencer')
      .leftJoinAndSelect('influencer.user', 'user')
      .where('user.id = :userId', { userId })
      .leftJoinAndSelect('user.profile_picture', 'profile_picture')
      .select([
        'influencer.id',
        'user.id',
        'user.first_name',
        'user.last_name',
        'user.gender',
        'user.dob',
        'profile_picture.id',
        'profile_picture.img_name',
        'profile_picture.img_url',
        'profile_picture.is_active',
      ])
      .getOne();
  }

  async findPersonalDetailOfInfluencer(userId: number) {
    return await this.influencerRepository
      .createQueryBuilder('influencer')
      .leftJoinAndSelect('influencer.user', 'user')
      .where('user.id = :userId', { userId })
      .leftJoinAndSelect('influencer.niche', 'niche')
      .leftJoinAndSelect('influencer.language', 'language')
      .leftJoinAndSelect('influencer.city', 'city')
      .select([
        'influencer.id',
        'influencer.interest',
        'niche.id',
        'language.id',
        'city.id',
      ])
      .getOne();
  }

  async findPinCodeDetails(pin_code: string) {
    return await this.pinCodeRepository.findOne({
      where: { pin_code },
    });
  }

  async findFullAddressByUserId(user_id: number) {
    return await this.influencerRepository
      .createQueryBuilder('influencer')
      .leftJoinAndSelect('influencer.addresses', 'addresses')
      .leftJoinAndSelect('influencer.user', 'user')
      .where('user.id = :user_id', { user_id })
      .select([
        'influencer.id',
        'user.id',
        'addresses.id',
        'addresses.house_no',
        'addresses.street',
        'addresses.landmark',
        'addresses.city',
        'addresses.state',
        'addresses.pin_code',
        'addresses.mobile_no',
        'addresses.full_name',
      ])
      .getOne();
  }

  async influencerCreateNewAddress(
    user_id: number,
    influencerAddressDto: InfluencerAddressDto,
  ) {
    const influencer = await this.findInfluencerByUserId(user_id);

    const {
      street,
      house_no,
      landmark,
      city,
      state,
      pin_code,
      mobile_no,
      full_name,
    } = influencerAddressDto;
    const createInfluencerAddress = this.addressRepository.create({
      street,
      house_no,
      landmark,
      city,
      state,
      pin_code,
      mobile_no,
      full_name,
      influencer,
    });
    const saveInfluencerAddress = await this.addressRepository.save(
      createInfluencerAddress,
    );
    await this.influencerRepository.update(
      { id: influencer.id },
      { addresses: saveInfluencerAddress },
    );
    return saveInfluencerAddress;
  }

  async influencerUpdateAddress(
    address_id: number,
    influencerAddressDto: InfluencerAddressDto,
  ) {
    const {
      street,
      house_no,
      landmark,
      city,
      state,
      pin_code,
      mobile_no,
      full_name,
    } = influencerAddressDto;
    const updatedAddress = await this.addressRepository.update(
      {
        id: address_id,
      },
      {
        house_no,
        street,
        landmark,
        city,
        state,
        pin_code,
        mobile_no,
        full_name,
      },
    );
  }

  async findInfluencerContactDetails(user_id: number) {
    const influencerContactDetails = await this.influencerRepository
      .createQueryBuilder('influencer')
      .leftJoinAndSelect('influencer.user', 'user')
      .where('user.id = :user_id', { user_id })
      .select(['influencer.id', 'user.id', 'user.email', 'user.contact_number'])
      .getOne();
    return influencerContactDetails.user;
  }
}
