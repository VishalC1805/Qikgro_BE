import {
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateCampaignStringEnumDto } from 'src/marketers/dtos/createCampaignsDto';
import { Campaign, PlatformEnum } from 'src/typeorm/marketer/campaign.entity';
import { Marketer } from 'src/typeorm/marketer/marketer.entity';
import { NichesCategories } from 'src/typeorm/niches_categories.entity';
import { AudienceDemography } from 'src/typeorm/audience_demography.entity';
import { In, Repository } from 'typeorm';
import { InstagramDeliverables } from 'src/typeorm/marketer/instagram-deliverables.entity';
import { YoutubeDeliverables } from 'src/typeorm/marketer/YoutubeDeliverables.entity';
import { Geographic_location } from 'src/typeorm/geographic_location.entity';
import { Languages } from 'src/typeorm/languages.entity';
import { CampaignInfluencerCountCategory } from 'src/typeorm/marketer/campaignInfluencerCount.entity';
import { CampaignInfluencerCategory } from 'src/typeorm/marketer/campaignInfluencerCategory.entity';
import { CampaignTentativeBudget } from 'src/typeorm/marketer/campaignBudget.entity';
import { CampaignProduct } from 'src/typeorm/marketer/campaignProduct.entity';
import { ImagesPicture } from 'src/typeorm/imagesPicture.entity';
import { CreateProductDto } from 'src/marketers/dtos/createProductDto';
import { CreateCampaignEventDatesDto } from 'src/marketers/dtos/createCampaignEventDatesDto';
import { CampaignEventDates } from 'src/typeorm/marketer/campaign_dates.entity';
import {
  CreateIG_DeliverableDto,
  CreateYT_DeliverableDto,
} from 'src/marketers/dtos/deliverables';
import { FileGetUrlService } from 'src/file-uploader/services/file-get-url/file-get-url.service';
import { CampaignStatusEnum } from 'src/marketers/types';

import {
  CampaignCollaborationStatus,
  marketerCampaignStatus,
} from 'src/typeorm/marketer/campaign_collaborations_status.entity';
import { ActionTimeline } from 'src/typeorm/timeAction.entity';
import {
  CampaignIgDeliverables,
  IgMediaTypeEnum,
} from 'src/typeorm/campaign_report/campaignIgDeliverables.entity';
import { IgPostMediaInsight } from 'src/typeorm/campaign_report/instagram/ig_post/ig_postMedia.entity';
import { IgStoryMediaInsight } from 'src/typeorm/campaign_report/instagram/ig_stories/ig_storiesMedia.entity';
import {
  removeTimestamp,
  removeTimestampWithoutNull,
} from 'src/utils/helpers/removeTimeStamp';
import { Brand } from 'src/typeorm/brand.entity';
import { CampaignCollaborationPricing } from 'src/typeorm/marketer/campaign_collaborations_pricing.entity';
import { InfluencerServicePrices } from 'src/typeorm/influencer/influencer_services/influencer_service_prices.entity';
import {
  CampaignDeliverableContentStatus,
  campaignDeliverablesStatusEnum,
} from 'src/typeorm/campaignDeliverableStatus.entity';
import { UpdateContentStatusDto } from 'src/marketers/dtos/changeStatusOfInfluencerDto';
import { CampaignPaymentMarketerInstalment } from 'src/typeorm/payment/camapign/installmentMarketer.entity';

@Injectable()
export class CampaignsService {
  constructor(
    @Inject('FILE_GET_SERVICES')
    private readonly fileGetUrlService: FileGetUrlService,

    @InjectRepository(Campaign)
    private readonly campaignRepository: Repository<Campaign>,

    @InjectRepository(AudienceDemography)
    private readonly audienceDemographyRepository: Repository<AudienceDemography>,

    @InjectRepository(InstagramDeliverables)
    private readonly instagram_deliverablesRepository: Repository<InstagramDeliverables>,

    @InjectRepository(YoutubeDeliverables)
    private readonly youtube_deliverablesRepository: Repository<YoutubeDeliverables>,

    @InjectRepository(NichesCategories)
    private readonly niches_categoriesRepository: Repository<NichesCategories>,

    @InjectRepository(Geographic_location)
    private readonly geoGraphic_locationRepository: Repository<Geographic_location>,

    @InjectRepository(Languages)
    private readonly languagesRepository: Repository<Languages>,

    @InjectRepository(CampaignInfluencerCountCategory)
    private readonly influencerCountCategoryRepository: Repository<CampaignInfluencerCountCategory>,

    @InjectRepository(CampaignInfluencerCategory)
    private readonly influencerCategoryRepository: Repository<CampaignInfluencerCategory>,

    @InjectRepository(CampaignTentativeBudget)
    private readonly tentativeBudgetRepository: Repository<CampaignTentativeBudget>,

    @InjectRepository(CampaignProduct)
    private readonly campaignProductRepository: Repository<CampaignProduct>,

    @InjectRepository(ImagesPicture)
    private readonly imagesRepository: Repository<ImagesPicture>,

    @InjectRepository(CampaignEventDates)
    private readonly campaignEventDatesRepository: Repository<CampaignEventDates>,

    @InjectRepository(CampaignCollaborationStatus)
    private readonly campaignCollaborationStatusRepository: Repository<CampaignCollaborationStatus>,

    @InjectRepository(ActionTimeline)
    private readonly actionTimelineRepository: Repository<ActionTimeline>,

    @InjectRepository(CampaignIgDeliverables)
    private readonly campaignIgDeliverablesRepository: Repository<CampaignIgDeliverables>,

    @InjectRepository(IgPostMediaInsight)
    private readonly igPostMediaInsightRepository: Repository<IgPostMediaInsight>,

    @InjectRepository(IgStoryMediaInsight)
    private readonly igStoryMediaInsightRepository: Repository<IgStoryMediaInsight>,

    @InjectRepository(Brand)
    private readonly brandRepository: Repository<Brand>,

    @InjectRepository(CampaignCollaborationPricing)
    private readonly campaignCollaborationPricingRepository: Repository<CampaignCollaborationPricing>,

    @InjectRepository(InfluencerServicePrices)
    private readonly influencerServicePricesRepository: Repository<InfluencerServicePrices>,

    @InjectRepository(CampaignDeliverableContentStatus)
    private readonly campaignDeliverableContentStatusRepository: Repository<CampaignDeliverableContentStatus>,

    @InjectRepository(CampaignPaymentMarketerInstalment)
    private readonly campaignPaymentMarketerInstalmentRepository: Repository<CampaignPaymentMarketerInstalment>,
  ) {}

  /**
   * getAllCampaigns
   * this service is return all campaigns return
   * @returns
   */
  async getAllCampaigns() {
    return await this.campaignRepository.find();
  }

  /**
   * getMarketerAllCampaigns
   * this service is return all campaigns by marketer id with pagination limit
   * @param marketer_id
   * @param skip
   * @param limit
   * @returns
   */
  async getMarketerAllCampaigns(
    marketer_id: number,
    skip: number,
    limit: number,
  ) {
    const campaigns = await this.campaignRepository
      .createQueryBuilder('campaign')
      .leftJoinAndSelect('campaign.marketer', 'marketer')
      .where('marketer.id = :id', { id: marketer_id })
      .andWhere('campaign.is_deleted = :is_deleted', { is_deleted: false })
      .leftJoinAndSelect('campaign.campaign_product', 'product')
      .leftJoinAndSelect('product.product_images', 'product_images')
      .leftJoinAndSelect('campaign.niches_category', 'niches_category')
      .select([
        'campaign.id',
        'campaign.campaign_name',
        'campaign.platform',
        'campaign.compensation_type',
        'product.id',
        'product_images.id',
        'product_images.img_url',
        'product_images.img_name',
        'niches_category.niche_name',
      ])
      .skip(skip)
      .take(limit)
      .getMany();

    // const mappedCampaigns = await Promise.all(
    //   campaigns.map(async (campaign) => ({
    //     ...campaign,
    //     campaign_product: {
    //       product_images: await Promise.all(
    //         campaign.campaign_product.product_images
    //           .filter((image) => image.is_active === false)
    //           .map(async (image) => ({
    //             id: image.id,
    //             img_url: await this.fileGetUrlService.getProfileImagesUrlFromS3(
    //               image.img_name,
    //             ),
    //           })),
    //       ),
    //     },
    //   })),
    // );
    // return mappedCampaigns;
    return campaigns;
  }

  /**
   * getMarketerStatusCampaigns
   * this service is return campaigns by marketer id and status of campaign with pagination limit
   * @param marketer_id
   * @param skip
   * @param limit
   * @param status
   * @returns
   */
  async getMarketerStatusCampaigns(
    marketer_id: number,
    skip: number,
    limit: number,
    status,
  ) {
    const campaigns = await this.campaignRepository.find({
      skip: skip,
      take: limit,
      where: {
        status: status,
        marketer: { id: marketer_id },
        is_deleted: false,
      },
      relations: [
        'campaign_product',
        'campaign_product.product_images',
        'niches_category',
      ],
      select: [
        'id',
        'campaign_name',
        'platform',
        'niches_category',
        'compensation_type',
        'campaign_product',
      ],
    });
    const mappedCampaigns = await Promise.all(
      campaigns.map(async (campaign) => ({
        ...campaign,
        campaign_product: {
          product_images: await Promise.all(
            campaign.campaign_product.product_images
              .filter((image) => image.is_active === false)
              .map(async (image) => ({
                id: image.id,
                img_url: await this.fileGetUrlService.getProfileImagesUrlFromS3(
                  image.img_name,
                ),
              })),
          ),
        },
      })),
    );
    return mappedCampaigns;
    // return campaigns;
  }

  async getMarketerCampaignWithStatus(
    marketer_id: number,
    status,
    campaign_id: number,
  ) {
    return await this.campaignRepository.findOne({
      where: {
        id: campaign_id,
        status: status,
        marketer: { id: marketer_id },
      },
      relations: ['instagram_deliverables'],
    });
  }
  // async getMarketerStatusCampaigns(
  //   marketer_id: number,
  //   skip: number,
  //   limit: number,
  //   status,
  // ) {
  //   const campaigns = await this.campaignRepository.find({
  //     skip: skip,
  //     take: limit,
  //     where: {
  //       status: status,
  //       marketer: { id: marketer_id },
  //     },
  //     relations: ['campaign_product'],
  //     select: [
  //       'id',
  //       'campaign_name',
  //       'platform',
  //       'compensation_type',
  //       'niches_categories',
  //       'campaign_product',
  //     ],
  //   });
  //   const ids = campaigns.map((campaign) => campaign.campaign_product.id);
  //   const productImages = await this.campaignProductRepository.find({
  //     where: {
  //       id: In(ids),
  //     },
  //     relations: ['images'],
  //     select: ['product_images'],
  //   });
  //   const image = await this.imagesRepository.findOne({
  //     where: { id: productImages[0]?.id },
  //   });

  //   return {
  //     ...campaigns,
  //     image,
  //   };
  // }

  /**
   * getMarketerStatusCampaignsCount
   * this service is return campaigns by marketer id and status of campaign
   * @param marketer_id
   * @param status
   * @returns
   */
  async getMarketerStatusCampaignsCount(marketer_id: number, status) {
    const campaigns = await this.campaignRepository.find({
      where: {
        status: status,
        marketer: { id: marketer_id },
        is_deleted: false,
      },
    });
    return campaigns.length;
  }

  async getMarketerCampaignTotalCount(marketer_id: number) {
    const campaigns = await this.campaignRepository.find({
      where: { marketer: { id: marketer_id }, is_deleted: false },
    });

    const statusCount = {
      All: 0,
      Archive: 0,
      Draft: 0,
      under_review: 0,
      Active: 0,
      Completed: 0,
    };

    campaigns.forEach((obj) => {
      statusCount.All++;
      statusCount[obj.status]++;
    });
    const resultObject = {
      all: statusCount.All,
      active: statusCount.Active,
      draft: statusCount.Draft,
      under_review: statusCount.under_review,
      completed: statusCount.Completed,
      archive: statusCount.Archive,
    };
    return resultObject;
  }

  /**
   * getMarketerCampaignsCount
   * get marketer's post
   * @param marketer_id
   * @returns
   */
  async getMarketerCampaignsCount(marketer_id: number) {
    const campaigns = await this.campaignRepository.find({
      where: { marketer: { id: marketer_id }, is_deleted: false },
    });
    return campaigns.length;
  }

  /**
   * getAllFromRelationalData
   *
   * with this service you get all relation data  for form
   * @returns
   */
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

    const influencerCountCategories =
      await this.influencerCountCategoryRepository.find({
        where: { is_active: true },
        select: [
          'id',
          'influencer_count_title',
          'influencer_count_description',
        ],
      });

    const InfluencerCategories = await this.influencerCategoryRepository.find({
      where: { is_active: true },
      select: ['id', 'category_title', 'category_description'],
    });

    const tentativeBudgetCategories = await this.tentativeBudgetRepository.find(
      {
        where: { is_active: true },
        select: ['id', 'budget_title', 'budget_description'],
      },
    );
    return {
      niches_categories: NichesCategories,
      languages: languages,
      number_of_influencer: influencerCountCategories,
      influencer_category: InfluencerCategories,
      tentative_budget: tentativeBudgetCategories,
      geoLocation: geoLocationPlaces,
    };
  }

  async getLocationDataForForm() {
    return await this.geoGraphic_locationRepository.find({
      where: { is_active: true },
      select: ['id', 'location_title', 'location_description', 'country'],
    });
  }

  async findAllNichesById(id: number) {
    try {
      return await this.niches_categoriesRepository.findOne({
        where: {
          id: id,
          is_active: true,
        },
      });
    } catch (error) {
      return error;
    }
  }
  async findAllLanguagesByIds(ids: number[]): Promise<Languages[]> {
    return await this.languagesRepository.find({
      where: {
        id: In(ids),
        is_active: true,
      },
    });
  }

  async findAllLocationsByIds(ids: number[]) {
    return await this.geoGraphic_locationRepository.find({
      where: {
        id: In(ids),
        is_active: true,
      },
    });
  }

  async findInfluencerCategory(id: number) {
    return await this.influencerCategoryRepository.findOne({ where: { id } });
  }

  async findNumberOfInfluencer(id: number) {
    return await this.influencerCountCategoryRepository.findOne({
      where: { id },
    });
  }
  async findTentativeBudget(id: number) {
    return await this.tentativeBudgetRepository.findOne({ where: { id } });
  }

  async createCampaignProduct(campaignProduct: CreateProductDto) {
    const { product_images, ...CampaignProduct } = campaignProduct;
    const ProductImagesIds: { id: number; img_name: string }[] =
      campaignProduct.product_images;

    const ids = ProductImagesIds.map((item) => item.id);
    const img_names = ProductImagesIds.map((item) => item.img_name);

    await this.imagesRepository.update(
      {
        id: In(ids),
        img_name: In(img_names),
      },
      { is_active: true },
    );

    const images = await this.imagesRepository.find({
      where: {
        id: In(ids),
        img_name: In(img_names),
      },
    });

    const product = this.campaignProductRepository.create({
      ...CampaignProduct,
      product_images: images,
    });
    return await this.campaignProductRepository.save(product);
  }

  async createEventDate(dates: CreateCampaignEventDatesDto) {
    const {
      applicationStartDate,
      lastDayToApproveInfluencer,
      contentVerification,
      LastDayOfContentPost,
    } = dates;
    const application_start_date = new Date(applicationStartDate);
    const approve_influencer_last_date = new Date(lastDayToApproveInfluencer);
    const content_verification_date = new Date(contentVerification);
    const post_on_social_media_end_day = new Date(LastDayOfContentPost);

    const event_dates = this.campaignEventDatesRepository.create({
      application_start_date,
      approve_influencer_last_date,
      content_verification_date,
      post_on_social_media_end_day,
    });
    return await this.campaignEventDatesRepository.save(event_dates);
  }

  async createCampaignIgDeliverables(deliverables: CreateIG_DeliverableDto) {
    const IgDeliverables =
      this.instagram_deliverablesRepository.create(deliverables);
    return await this.instagram_deliverablesRepository.save(IgDeliverables);
  }

  async createCampaignYtDeliverables(deliverables: CreateYT_DeliverableDto) {
    try {
      const YtDeliverables =
        this.youtube_deliverablesRepository.create(deliverables);
      return await this.youtube_deliverablesRepository.save(YtDeliverables);
    } catch (error) {
      // Use error.status and error.message to customize the response
      const status = error.status || HttpStatus.INTERNAL_SERVER_ERROR;
      const message = error.message || 'Internal server error';
      throw new HttpException(message, status);
    }
  }

  async createNew_Campaign(
    newCampaignDto: CreateCampaignStringEnumDto,
    NichesCategory: NichesCategories,
    InfluencerCategory: CampaignInfluencerCategory,
    NumberOfInfluencer: CampaignInfluencerCountCategory,
    AllLanguages: Languages[],
    AllLocations: Geographic_location[],
    TentativeBudget: CampaignTentativeBudget,
    event_dates: CampaignEventDates,
    campaign_product: CampaignProduct,
    ig_deliverables: InstagramDeliverables,
    yt_deliverables: YoutubeDeliverables,
    marketer: Marketer,
    AllLocationsForInfluencer: Geographic_location[],
    AllLanguagesForInfluencer: Languages[],
  ) {
    const newCampaign = this.campaignRepository.create({
      ...newCampaignDto,
      campaign_event_dates: event_dates,
      campaign_product: campaign_product,
      instagram_deliverables: ig_deliverables,
      youtube_deliverables: yt_deliverables,
      number_of_influencer: NumberOfInfluencer,
      influencer_category: InfluencerCategory,
      niches_category: NichesCategory,
      languages: AllLanguages,
      locations: AllLocations,
      tentative_budget: TentativeBudget,
      marketer: marketer,
      influencer_locations: AllLocationsForInfluencer,
      influencer_languages: AllLanguagesForInfluencer,
    });
    return await this.campaignRepository.save(newCampaign);
  }

  async findAllCampaignCollabs(campaignId) {
    return await this.campaignCollaborationStatusRepository
      .createQueryBuilder('collabs')
      .where('collabs.campaign.id = :id', { id: campaignId })
      .leftJoinAndSelect('collabs.influencer', 'influencer')
      .leftJoinAndSelect('influencer.user', 'user')
      .leftJoinAndSelect(
        'user.profile_picture',
        'profile_picture',
        'profile_picture.is_active = :isProfileActive',
        { isProfileActive: true },
      )
      .select([
        'collabs.id',
        'collabs.status',
        'influencer.id',
        'influencer.interest',
        'user.id',
        'user.first_name',
        'user.last_name',
        'user.gender',
        'profile_picture.img_url',
        'profile_picture.img_name',
      ])
      .getMany();
  }

  async findCampaignById(id: number) {
    return await this.campaignRepository
      .createQueryBuilder('campaign')
      .where('campaign.id = :id', { id })
      .getOne();
  }

  async findIsThisDeliverableBelongToMarketer(
    deliverableId: number,
    campaignId: number,
    marketerUserId: number,
  ) {
    const campaign = await this.campaignRepository
      .createQueryBuilder('campaign')
      .leftJoinAndSelect('campaign.ig_deliverables', 'ig_deliverables')

      .leftJoinAndSelect(
        'campaign.youtube_deliverables',
        'youtube_deliverables',
      )
      .leftJoinAndSelect('campaign.marketer', 'marketer')
      .leftJoinAndSelect('marketer.user', 'marketerUser')
      .where('campaign.id = :campaignId', { campaignId })
      .andWhere(
        '(ig_deliverables.id = :deliverableId AND campaign.platform = :instagram)',
        {
          deliverableId,
          instagram: PlatformEnum.Instagram,
        },
      )
      .leftJoinAndSelect('ig_deliverables.collabs', 'collabs')
      .leftJoinAndSelect(
        'collabs.contentStatus',
        'contentStatus',
        'contentStatus.status =:approved',
        { approved: campaignDeliverablesStatusEnum.Approved },
      )
      .leftJoinAndSelect('collabs.influencer', 'influencer')
      .leftJoinAndSelect('collabs.igPostMediaInsights', 'igPostMediaInsights')
      .leftJoinAndSelect('influencer.user', 'influencerUser')
      .leftJoinAndSelect(
        'influencerUser.profile_picture',
        'influencerProfile',
        'influencerProfile.is_active = :isActive',
        { isActive: true },
      )
      .addSelect(
        `
      (SELECT json_build_object(
        'id', influencerProfile.id,
        'img_name', influencerProfile.img_name,
        'img_url', influencerProfile.img_url
      ) FROM influencer_profile_picture influencerProfile WHERE influencerProfile.is_active = true LIMIT 1) AS profile_picture
    `,
      )
      .leftJoinAndSelect('contentStatus.content', 'content')
      // .leftJoinAndSelect('post_insights.IgPostCollabWith', 'IGPostCollab')
      .andWhere('marketerUser.id =:marketerUserId', { marketerUserId })
      .select([
        'campaign.id',
        'campaign.campaign_name',
        'ig_deliverables.id',
        'ig_deliverables.media_type',
        'ig_deliverables.deliverable_name',
        'collabs.id',
        'collabs.status',
        'influencer.id',
        'influencerUser.id',
        'influencerUser.first_name',
        'influencerUser.last_name',
        'influencerProfile.id',
        'influencerProfile.img_url',
        'influencerProfile.img_name',
        'contentStatus.id',
        'contentStatus.status',
        'content.id',
        'content.img_name',
        'content.img_url',
        'marketer.id',
        'marketerUser.id',
        'igPostMediaInsights.id',
        'igPostMediaInsights.impressions',
        'igPostMediaInsights.total_interactions',
        'igPostMediaInsights.reach',
        'igPostMediaInsights.saved',
        'igPostMediaInsights.shares',
        'igPostMediaInsights.likes',
        'igPostMediaInsights.post_media_link',
        'igPostMediaInsights.comments',
      ])
      .getOne();
    return campaign;
  }

  async findCampaignDeliverableAllContentInsights(
    deliverableId: number,
    marketerUserId: number,
  ) {
    const deliverables = await this.campaignIgDeliverablesRepository
      .createQueryBuilder('ig_deliverables')
      .where('ig_deliverables.id =:deliverableId', { deliverableId })
      .getOne();

    if (deliverables && deliverables.media_type === IgMediaTypeEnum.post) {
      const igPostMediaInsightQuery = this.igPostMediaInsightRepository
        .createQueryBuilder('postInsights')
        .leftJoinAndSelect(
          'postInsights.IgPostCollabWith',
          'collabs',
          'collabs.status =:collabStatus',
          { collabStatus: marketerCampaignStatus.HIRED },
        )

        .leftJoinAndSelect('collabs.campaign', 'campaign')
        .leftJoinAndSelect('collabs.influencer', 'collabInfluencer')
        .leftJoinAndSelect('collabInfluencer.user', 'influencerUser')
        .leftJoinAndSelect(
          'influencerUser.profile_picture',
          'influencerProfile',
          'influencerProfile.is_active = :isActive',
          { isActive: true },
        )
        .addSelect(
          `
      (SELECT json_build_object(
        'id', influencerProfile.id,
        'img_name', influencerProfile.img_name,
        'img_url', influencerProfile.img_url
      ) FROM influencer_profile_picture influencerProfile WHERE influencerProfile.is_active = true LIMIT 1) AS profile_picture
    `,
        )
        .leftJoinAndSelect('campaign.marketer', 'marketer')
        .leftJoinAndSelect(
          'marketer.user',
          'marketerUser',
          'marketerUser.id =:marketerUserId',
          { marketerUserId },
        )
        .leftJoinAndSelect(
          'postInsights.ig_deliverables',
          'ig_deliverables',
          'ig_deliverables.id =:deliverableId',
          { deliverableId },
        )
        .leftJoinAndSelect('ig_deliverables.content_reviews', 'contentReviews')
        .where('contentReviews.status =:reviewStatus', {
          reviewStatus: campaignDeliverablesStatusEnum.Approved,
        })
        .leftJoinAndSelect('contentReviews.content', 'content')
        .leftJoinAndSelect('contentReviews.collabDetail', 'collabDetail')
        .innerJoinAndSelect(
          'collabDetail.influencer',
          'collabContentInfluencer',
          'collabContentInfluencer.id = collabInfluencer.id',
        )
        .leftJoinAndSelect('ig_deliverables.collab_pricing', 'collab_pricing')
        .innerJoinAndSelect(
          'collab_pricing.collab',
          'pricing_collab',
          'pricing_collab.id = collabDetail.id',
        )
        .select([
          'postInsights.id',
          'postInsights.impressions',
          'postInsights.total_interactions',
          'postInsights.reach',
          'postInsights.saved',
          'postInsights.shares',
          'postInsights.likes',
          'postInsights.post_media_link',
          'postInsights.comments',
          'collabs.id',
          'collabs.status',
          'campaign.id',
          'campaign.campaign_name',
          'collabInfluencer.id',
          'influencerUser.id',
          'influencerUser.first_name',
          'influencerUser.last_name',
          'campaign.id',
          'campaign.campaign_name',
          'ig_deliverables.id',
          'ig_deliverables.media_type',
          'ig_deliverables.deliverable_name',
          'collab_pricing.id',
          'collab_pricing.amount',
          'influencerProfile.id',
          'influencerProfile.img_url',
          'influencerProfile.img_name',
          'contentReviews.status',
          'content.img_name',
          'content.img_url',
          'content.img_name',
        ]);
      const igPostMediaInsight = await igPostMediaInsightQuery.getMany();
      const totalCount = await igPostMediaInsightQuery.getCount();

      const contentInsights = igPostMediaInsight.map(this.flattenResponse);
      return {
        contentInsights,
        totalCount,
      };
    } else {
      const igStoryMediaInsightQuery = this.igStoryMediaInsightRepository
        .createQueryBuilder('storyInsights')
        .leftJoinAndSelect(
          'storyInsights.IgStoryCollabWith',
          'collabs',
          'collabs.status =:collabStatus',
          { collabStatus: marketerCampaignStatus.HIRED },
        )
        .leftJoinAndSelect('collabs.campaign', 'campaign')
        .leftJoinAndSelect('collabs.influencer', 'collabInfluencer')
        .leftJoinAndSelect('collabInfluencer.user', 'influencerUser')
        .leftJoinAndSelect('campaign.marketer', 'marketer')
        .leftJoinAndSelect(
          'marketer.user',
          'marketerUser',
          'marketerUser.id =:marketerUserId',
          { marketerUserId },
        )
        .leftJoinAndSelect(
          'storyInsights.ig_deliverables',
          'ig_deliverables',
          'ig_deliverables.id =:deliverableId',
          { deliverableId },
        )
        .leftJoinAndSelect('ig_deliverables.content_reviews', 'contentReviews')
        .leftJoinAndSelect('contentReviews.collabDetail', 'collabDetail')
        .innerJoinAndSelect(
          'collabDetail.influencer',
          'collabContentInfluencer',
          'collabContentInfluencer.id = collabInfluencer.id',
        )
        .leftJoinAndSelect('ig_deliverables.collab_pricing', 'collab_pricing')
        .innerJoinAndSelect(
          'collab_pricing.collab',
          'pricing_collab',
          'pricing_collab.id = collabDetail.id',
        );
      const contentInsights = await igStoryMediaInsightQuery.getMany();
      const totalCount = await igStoryMediaInsightQuery.getCount();
      return { contentInsights, totalCount };
    }
  }

  flattenResponse = (response) => {
    return {
      id: response.id,
      impressions: response.impressions,
      total_interactions: response.total_interactions,
      reach: response.reach,
      saved: response.saved,
      shares: response.shares,
      comments: response.comments,
      likes: response.likes,
      post_media_link: response.post_media_link,
      IgPostCollabWithId: response.IgPostCollabWith.id,
      IgPostCollabWithStatus: response.IgPostCollabWith.status,
      campaignId: response.IgPostCollabWith.campaign.id,
      campaign_name: response.IgPostCollabWith.campaign.campaign_name,
      influencerId: response.IgPostCollabWith.influencer.id,
      userId: response.IgPostCollabWith.influencer.user.id,
      first_name: response.IgPostCollabWith.influencer.user.first_name,
      last_name: response.IgPostCollabWith.influencer.user.last_name,
      profile_picture_img_name:
        response.IgPostCollabWith.influencer.user.profile_picture[0].img_name,
      profile_picture_img_url:
        response.IgPostCollabWith.influencer.user.profile_picture[0].img_url,
      ig_deliverablesId: response.ig_deliverables.id,
      media_type: response.ig_deliverables.media_type,
      deliverable_name: response.ig_deliverables.deliverable_name,
      collab_pricingId: response.ig_deliverables.collab_pricing[0].id,
      amount: response.ig_deliverables.collab_pricing[0].amount,
      content_img_name:
        response.ig_deliverables.content_reviews[0].content.img_name,
      content_img_url:
        response.ig_deliverables.content_reviews[0].content.img_url,
    };
  };

  async findIsThisCampaignBelongToMarketer(
    campaignId: number,
    marketerUserId: number,
  ) {
    return await this.campaignRepository
      .createQueryBuilder('campaign')
      .leftJoinAndSelect('campaign.marketer', 'marketer')
      .leftJoinAndSelect('marketer.user', 'marketerUser')
      .where('campaign.id =:campaignId', { campaignId })
      .andWhere('marketerUser.id =:marketerUserId', { marketerUserId })
      .getOne();
  }

  async getCampaignReport(campaignId: number) {
    const campaignData = await this.campaignRepository
      .createQueryBuilder('campaign')
      .where('campaign.id =:campaignId', { campaignId })
      .leftJoinAndSelect('campaign.number_of_influencer', 'influencerCount')
      .leftJoinAndSelect(
        'campaign.collaboration',
        'collab',
        'collab.status = :status',
        { status: marketerCampaignStatus.HIRED },
      )
      .leftJoinAndSelect('collab.collab_pricing', 'collab_pricing')
      .leftJoinAndSelect('collab.ig_deliverables', 'ig_deliverables')
      .leftJoinAndSelect(
        'ig_deliverables.story_media_insights',
        'story_insights',
        'ig_deliverables.media_type =:mediaTypeStory',
        { mediaTypeStory: IgMediaTypeEnum.story },
      )
      .leftJoinAndSelect(
        'ig_deliverables.post_media_insights',
        'post_insights',
        'ig_deliverables.media_type =:mediaTypePost AND post_insights.IgPostCollabWith.id = collab.id',
        { mediaTypePost: IgMediaTypeEnum.post },
      )
      .select([
        'campaign.id',
        'campaign.campaign_name',
        'campaign.platform',
        'campaign.status',
        'campaign.campaign_description',
        'collab.id',
        'collab.status',
        'collab_pricing.id',
        'collab_pricing.amount',
        'ig_deliverables.id',
        'ig_deliverables.media_type',
        'ig_deliverables.deliverable_name',
        'post_insights',
        'story_insights',
      ])
      .getOne();
    const result = this.calculateCampaignMetrics(campaignData);
    const { collaboration, ...campaignDetails } = campaignData;
    return { campaignDetails, kpi: result };
  }

  calculateCampaignMetrics = (campaignData) => {
    const totalCost = campaignData.collaboration.reduce((sum, collab) => {
      return sum + collab.collab_pricing[0].amount;
    }, 0);

    const totalImpressions = campaignData.collaboration.reduce(
      (sum, collab) => {
        return (
          sum +
          collab.ig_deliverables.reduce((innerSum, deliv) => {
            return (
              innerSum +
              deliv.post_media_insights.reduce((insightSum, insight) => {
                return insightSum + insight.impressions;
              }, 0)
            );
          }, 0)
        );
      },
      0,
    );

    const totalLikes = campaignData.collaboration.reduce((sum, collab) => {
      return (
        sum +
        collab.ig_deliverables.reduce((innerSum, deliv) => {
          return (
            innerSum +
            deliv.post_media_insights.reduce((insightSum, insight) => {
              return insightSum + insight.likes;
            }, 0)
          );
        }, 0)
      );
    }, 0);

    const totalComments = campaignData.collaboration.reduce((sum, collab) => {
      return (
        sum +
        collab.ig_deliverables.reduce((innerSum, deliv) => {
          return (
            innerSum +
            deliv.post_media_insights.reduce((insightSum, insight) => {
              return insightSum + insight.comments;
            }, 0)
          );
        }, 0)
      );
    }, 0);

    const totalShares = campaignData.collaboration.reduce((sum, collab) => {
      return (
        sum +
        collab.ig_deliverables.reduce((innerSum, deliv) => {
          return (
            innerSum +
            deliv.post_media_insights.reduce((insightSum, insight) => {
              return insightSum + insight.shares;
            }, 0)
          );
        }, 0)
      );
    }, 0);

    let influencerHired = 0;
    let totalSpent = 0;
    let totalDeliverable = 0;
    let totalInteractions = 0;

    // Iterate through collaborations
    campaignData.collaboration.forEach((collab) => {
      if (collab.status === 'hired') {
        influencerHired++; // Count hired influencers

        // Sum up the collab_pricing amount
        collab.collab_pricing.forEach((pricing) => {
          totalSpent += pricing.amount;
        });

        // Count total deliverables and sum insights
        collab.ig_deliverables.forEach((deliverable) => {
          totalDeliverable++;
          deliverable.post_media_insights.forEach((insight) => {
            totalInteractions += insight.total_interactions;
          });
        });
      }
    });
    const engagementRate =
      totalImpressions > 0
        ? parseFloat(((totalInteractions / totalImpressions) * 100).toFixed(2))
        : 0;

    const totalEngagement = totalLikes + totalComments + totalShares;
    const CPE = totalEngagement > 0 ? totalCost / totalEngagement : 0;
    const CPC = totalComments > 0 ? totalCost / totalComments : 0;
    const CPM =
      totalImpressions > 0 ? (totalCost / totalImpressions) * 1000 : 0;
    const CPV = totalImpressions > 0 ? totalCost / totalImpressions : 0;

    const minReport = [
      {
        cardHeading: 'Influencer',
        cardDataNumber: influencerHired,
        progressBarValue: 40,
      },
      {
        cardHeading: 'Engagement Rate',
        cardDataNumber: engagementRate,
        progressBarValue: 180,
      },
      {
        cardHeading: 'Total Spent',
        cardDataNumber: totalSpent,
        progressBarValue: 110,
      },
      {
        cardHeading: 'Total Deliverables',
        cardDataNumber: totalDeliverable,
        progressBarValue: 55,
      },
    ];

    return {
      CPE: {
        amount: CPE.toFixed(2),
        like: (totalLikes > 0 ? totalCost / totalLikes : 0).toFixed(2),
        comment: CPC.toFixed(2),
        share: (totalShares > 0 ? totalCost / totalShares : 0).toFixed(2),
      },
      CPC: {
        amount: CPC.toFixed(2),
        comment: totalComments,
      },
      CPM: {
        amount: CPM.toFixed(2),
      },
      CPV: {
        amount: CPV.toFixed(2),
      },
      minReport,
    };
  };

  async findCampaignInfluencerLeaderBoardForReporting(
    campaignId: number,
    limit: number,
    skip: number,
    filterConfig: {
      key: string;
      orderBy: 'ASC' | 'DESC';
    },
  ) {
    const collabQuery = this.campaignCollaborationStatusRepository
      .createQueryBuilder('collab')
      .leftJoinAndSelect('collab.campaign', 'campaign')
      .where('campaign.id =:campaignId', { campaignId })
      .andWhere('collab.status =:collabStatus', {
        collabStatus: marketerCampaignStatus.HIRED,
      })
      .skip(skip)
      .take(limit)
      .leftJoinAndSelect('collab.influencer', 'influencer')
      .leftJoinAndSelect('influencer.instagram', 'instagram')

      .leftJoinAndSelect('influencer.user', 'influencerUser')
      .leftJoinAndSelect('influencerUser.profile_picture', 'influencerProfile')
      .leftJoinAndSelect('collab.collab_pricing', 'collab_pricing')
      .leftJoinAndSelect('collab_pricing.deliverable', 'deliverable')
      .leftJoinAndSelect(
        'deliverable.story_media_insights',
        'story_insights',
        'deliverable.media_type = :mediaTypeStory',
        { mediaTypeStory: IgMediaTypeEnum.story },
      )
      .leftJoinAndSelect(
        'deliverable.post_media_insights',
        'post_insights',
        'deliverable.media_type = :mediaTypePost AND post_insights.IgPostCollabWith.id = collab.id',
        { mediaTypePost: IgMediaTypeEnum.post },
      )
      .orderBy(
        filterConfig.key === 'influencer_name'
          ? `influencerUser.first_name`
          : `collab.id`,
        filterConfig.orderBy,
      )
      .select([
        'collab.id',
        'collab.status',
        'campaign.id',
        'campaign.campaign_name',
        'campaign.platform',
        'campaign.status',
        'influencer.id',
        'influencer.IsActive',
        'influencerUser.first_name',
        'influencerUser.last_name',
        'influencerProfile.id',
        'influencerProfile.img_name',
        'influencerProfile.img_url',
        'influencerProfile.is_active',
        'collab_pricing.id',
        'collab_pricing.amount',
        'deliverable.media_type',
        'deliverable.id',
        'deliverable.deliverable_name',
        'post_insights.id',
        'post_insights.impressions',
        'post_insights.total_interactions',
        'post_insights.reach',
        'post_insights.saved',
        'post_insights.shares',
        'post_insights.comments',
        'post_insights.likes',
        'post_insights.profile_visits',
        'post_insights.profile_activity',
        'post_insights.follows',
        'story_insights',
        'instagram.followers',
      ]);
    const influencerLeaderBoard = await collabQuery.getMany();
    const influencerCount = await collabQuery.getCount();
    return { influencerLeaderBoard, influencerCount };
  }

  async findCampaignAndCollabById(id: number) {
    return await this.campaignRepository
      .createQueryBuilder('campaign')
      .where('campaign.id =:id', { id })
      .leftJoinAndSelect('campaign.collaboration', 'collaboration')
      .select(['campaign', 'collaboration'])
      .getOne();
  }

  async getCampaignIgDeliverableByCampaignId(campaign: Campaign) {
    return await this.campaignIgDeliverablesRepository.find({
      where: {
        campaign: {
          id: campaign.id,
        },
      },
    });
  }

  async createCampaignIgDeliverablesForInsight(
    deliverable_name: string,
    deliverable_descriptions: string,
    media_type: IgMediaTypeEnum,
    campaign: Campaign,
  ) {
    try {
      const campaignIgDeliverables =
        this.campaignIgDeliverablesRepository.create({
          deliverable_name,
          media_type,
          deliverable_descriptions,
          campaign,
        });
      return await this.campaignIgDeliverablesRepository.save(
        campaignIgDeliverables,
      );
    } catch (error) {
      console.log(error);
    }
  }

  async getCollaborationStatusById(collabId: number) {
    return await this.campaignCollaborationStatusRepository
      .createQueryBuilder('collab')
      .where('collab.id =:collabId', { collabId })
      .leftJoinAndSelect('collab.campaign', 'campaign')
      .leftJoinAndSelect('collab.influencer', 'influencer')
      .leftJoinAndSelect('collab.statusTimelines', 'statusTimeline')
      .select([
        'collab.id',
        'collab.status',
        'campaign.id',
        'influencer.id',
        'statusTimeline',
      ])
      .getOne();
  }

  async updateInfluencerCampaignStatus(
    id: number,
    status: marketerCampaignStatus,
  ) {
    const campaignCollaboration = await this.getCollaborationStatusById(id);
    if (campaignCollaboration) {
      const { campaign, influencer, statusTimelines, ...campaign_collab } =
        campaignCollaboration;
      const campaignAction = this.actionTimelineRepository.create({
        campaignCollaboration: campaign_collab,
        status: status,
      });
      const campaignActionSaved = await this.actionTimelineRepository.save(
        campaignAction,
      );
      campaignCollaboration.statusTimelines.push(campaignActionSaved);
      campaignCollaboration.status = status;
      return await this.campaignCollaborationStatusRepository.save(
        campaignCollaboration,
      );
    }
    return null;
  }

  async findCollabStatusIsHired(CollabId: number) {
    return await this.actionTimelineRepository.find({
      where: {
        campaignCollaboration: { id: CollabId },
        status: marketerCampaignStatus.HIRED,
      },
    });
  }

  /// delete and do heere

  async assignCollaborationCampaignPricing(
    influencerId: number,
    collab_id: number,
    campaign_id: number,
  ) {
    const influencerPricing = await this.influencerServicePricesRepository
      .createQueryBuilder('pricing')
      .leftJoinAndSelect('pricing.instagram_service_price', 'ig_pricing')
      .leftJoinAndSelect('pricing.influencer', 'influencer')
      .where('influencer.id =:influencerId', { influencerId })
      .select(['pricing.id', 'ig_pricing', 'influencer.id'])
      .getOne();

    console.log('Influencer pricing', influencerPricing);
    const campaignIgDeliverable =
      await this.campaignIgDeliverablesRepository.find({
        where: { campaign: { id: campaign_id } },
      });
    console.log('campaignIgDeliverable', campaignIgDeliverable);
    const data = campaignIgDeliverable.map((ig_deliverable) => ({
      ig_deliverable,
    }));
    // const createCollaborationStatus =
    //   this.campaignCollaborationPricingRepository.create({
    //     collab: { id: collab_id },
    //     deliverable: { id: campaignIgDeliverable.id },
    //   });
  }

  async initializeInstagramDeliverablesWithInsights(collaborationId: number) {
    const CollaborationInfluencerDetails =
      await this.getCollaborationStatusById(collaborationId);
    if (
      CollaborationInfluencerDetails.status === marketerCampaignStatus.HIRED
    ) {
      const IgDeliverables = await this.getCampaignIgDeliverableByCampaignId(
        CollaborationInfluencerDetails.campaign,
      );
      IgDeliverables.map(async (deliverable) => {
        const { id } = deliverable;
        if (deliverable.media_type === IgMediaTypeEnum.post) {
          const data = await this.igPostMediaInsightRepository.find({
            where: {
              ig_deliverables: {
                id: id,
              },
              IgPostCollabWith: {
                id: CollaborationInfluencerDetails.id,
              },
            },
          });
          if (data.length < 1) {
            const CreateIgPostInsight =
              this.igPostMediaInsightRepository.create({
                ig_deliverables: deliverable,
                IgPostCollabWith: CollaborationInfluencerDetails,
              });
            const data2 = await this.igPostMediaInsightRepository.save(
              CreateIgPostInsight,
            );
          }
        } else if (deliverable.media_type === IgMediaTypeEnum.story) {
          const data = await this.igStoryMediaInsightRepository.find({
            where: {
              ig_deliverables: {
                id: id,
              },
              IgStoryCollabWith: {
                id: CollaborationInfluencerDetails.id,
              },
            },
          });

          if (data.length < 1) {
            const CreateIgStoryInsight =
              this.igStoryMediaInsightRepository.create({
                ig_deliverables: deliverable,
                IgStoryCollabWith: CollaborationInfluencerDetails,
              });
            const saveIgStory = await this.igStoryMediaInsightRepository.save(
              CreateIgStoryInsight,
            );
          }
        } else {
          throw new Error('Cannot create Insight data');
        }
      });
    }
  }

  async addDeliverableAmount(collaborationId: number, deliverableId: number) {
    const influencer = await this.campaignCollaborationStatusRepository
      .createQueryBuilder('collabStatus')
      .leftJoinAndSelect('collabStatus.influencer', 'influencer')
      .where('collabStatus.id =: collaborationId', { collaborationId })
      .getOne();

    const instagramPricing = await this.influencerServicePricesRepository
      .createQueryBuilder('prices')
      .leftJoinAndSelect(
        'prices.instagram_service_price',
        'instagramServicePrice',
      )
      .leftJoinAndSelect('prices.influencer', 'influencer')
      .where('influencer.id = :influencerId', { influencerId: influencer.id })
      .getOne();

    const collabPrice = this.campaignCollaborationPricingRepository.create();
  }
  async getAllCampaignCollaborationRequestForAllCampaign(marketerId: number) {
    const campaigns = await this.campaignRepository
      .createQueryBuilder('campaign')
      .leftJoinAndSelect('campaign.collaboration', 'collaboration')
      .leftJoinAndSelect('campaign.marketer', 'marketer')
      .where('collaboration.status = :status', {
        status: marketerCampaignStatus.APPLIED,
      })
      .leftJoinAndSelect('collaboration.influencer', 'influencer')
      .leftJoinAndSelect('influencer.user', 'user')
      .andWhere('marketer.id = :id', { id: marketerId })
      .getMany();
    return campaigns;
  }

  async getCampaignDetailsWithId(id: number, marketer_id: number) {
    const campaign = await this.campaignRepository.findOne({
      where: {
        id: id,
        marketer: { id: marketer_id },
      },
      relations: [
        'campaign_product',
        'campaign_product.product_images',
        'youtube_deliverables',
        'instagram_deliverables',
        'niches_category',
        'campaign_event_dates',
        'influencer_category',
        'number_of_influencer',
        'collaboration',
        'locations',
        'languages',
      ],
      select: [
        'id',
        'campaign_name',
        'instagram_handle',
        'platform',
        'compensation_type',
        'campaign_product',
        'created_at',
        'campaign_description',
        'collaboration',
      ],
    });
    return removeTimestamp(campaign);
  }

  async getCampaignDetailWithId(user_id: number, marketer_id: number) {
    const campaign = await this.campaignRepository
      .createQueryBuilder('campaign')
      .leftJoinAndSelect('campaign.niches_category', 'niches_category')
      .leftJoinAndSelect(
        'campaign.campaign_event_dates',
        'campaign_event_dates',
      )
      .leftJoinAndSelect('campaign.campaign_product', 'campaign_product')
      .leftJoinAndSelect('campaign_product.product_images', 'product_images')
      .leftJoinAndSelect('campaign.marketer', 'marketer')
      .leftJoinAndSelect(
        'campaign.instagram_deliverables',
        'instagram_deliverables',
      )
      // .leftJoinAndSelect('campaign.yt_deliverables', 'yt_deliverables')
      .leftJoinAndSelect('campaign.ig_deliverables', 'ig_deliverables')
      .leftJoinAndSelect(
        'campaign.youtube_deliverables',
        'youtube_deliverables',
      )
      .leftJoinAndSelect('campaign.locations', 'locations')
      .leftJoinAndSelect(
        'campaign.influencer_locations',
        'influencer_locations',
      )
      .leftJoinAndSelect('campaign.languages', 'languages')
      .leftJoinAndSelect(
        'campaign.number_of_influencer',
        'number_of_influencer',
      )
      .leftJoinAndSelect('campaign.influencer_category', 'influencer_category')
      .leftJoinAndSelect('campaign.tentative_budget', 'tentative_budget')
      .leftJoinAndSelect(
        'campaign.influencer_languages',
        'influencer_languages',
      )
      .where('campaign.id = :user_id', { user_id })
      .andWhere('marketer.id = :id', { id: marketer_id })
      .andWhere('campaign.is_deleted = :is_deleted', { is_deleted: false })
      .select([
        'campaign',
        'niches_category',
        'campaign_event_dates',
        'campaign_product',
        'product_images',
        'marketer',
        'instagram_deliverables',
        'ig_deliverables',
        'youtube_deliverables',
        'locations',
        'influencer_locations',
        'languages',
        'number_of_influencer',
        'influencer_category',
        'tentative_budget',
        'influencer_languages',
      ])
      .getOne();
    return removeTimestampWithoutNull(campaign);
  }

  async softDeleteCampaignWithMarketerId(
    campaign_id: number,
    marketer_id: number,
  ) {
    const updateResult = await this.campaignRepository
      .createQueryBuilder('campaign')
      .leftJoinAndSelect('campaign.marketer', 'marketer')
      .update()
      .set({ is_deleted: true, status: CampaignStatusEnum.Archive })
      .where('campaign.id = :campaign_id', { campaign_id })
      .andWhere('marketer.id = :marketer_id', { marketer_id })
      .execute();

    if (updateResult.affected === 0) {
      throw new NotFoundException(
        `Item with id ${campaign_id} and marketer_id ${campaign_id} not found`,
      );
    }
  }

  async getCampaignStatusNotificationDetails(marketerId: number) {
    return await this.brandRepository
      .createQueryBuilder('brand')
      .leftJoinAndSelect('brand.marketer', 'marketer')
      .where('marketer.id = :marketerId', { marketerId })
      .leftJoinAndSelect('marketer.company_logo', 'company_logo')
      .select([
        'brand.id',
        'brand.brand_name',
        'marketer.id',
        'company_logo.id',
      ])
      .getOne();
  }

  async getAllActiveCampaignWithContentVerification(
    marketerUserId: number,
    limit: number,
    skip: number,
  ) {
    const campaignContentQuery = this.campaignRepository
      .createQueryBuilder('campaign')
      .leftJoinAndSelect('campaign.marketer', 'marketer')
      .leftJoinAndSelect('marketer.user', 'user', 'user.id =:marketerUserId', {
        marketerUserId,
      })
      .andWhere('campaign.status IN (:...campaignStatus)', {
        campaignStatus: [CampaignStatusEnum.Active, CampaignStatusEnum.Live],
      })
      .leftJoinAndSelect('campaign.ig_deliverables', 'ig_deliverables')
      .leftJoinAndSelect('ig_deliverables.collabs', 'collabs')
      .leftJoinAndSelect('collabs.collab_pricing', 'collab_pricing')
      .leftJoinAndSelect('ig_deliverables.content_reviews', 'content_reviews')
      .leftJoinAndSelect('content_reviews.content', 'contentImages')
      .leftJoinAndSelect('campaign.campaign_product', 'product')
      .leftJoinAndSelect('campaign.campaign_event_dates', 'eventDate')
      .leftJoinAndSelect('product.product_images', 'productImages')
      .select([
        'campaign.id',
        'campaign.campaign_name',
        'campaign.platform',
        'campaign.status',
        'marketer.id',
        'user.id',
        'user.first_name',
        'user.last_name',
        'product.id',
        'productImages.id',
        'productImages.img_name',
        'productImages.img_url',
        'ig_deliverables.id',
        'ig_deliverables.deliverable_name',
        'ig_deliverables.deliverable_descriptions',
        'collabs',
        'eventDate',
        'collab_pricing',
        'content_reviews',
        'contentImages.id',
        'contentImages.img_url',
        'contentImages.img_name',
      ]);
    const totalCampaignCount = await campaignContentQuery.getCount();
    const campaignContent = await campaignContentQuery
      .skip(skip)
      .take(limit)
      .getMany();

    let totalPayable = 0;
    const campaignContentDetails = await Promise.all(
      campaignContent.map(async (campaign) => {
        const installment =
          await this.campaignPaymentMarketerInstalmentRepository
            .createQueryBuilder('installment')
            .leftJoinAndSelect('installment.campaign', 'campaign')
            .where('campaign.id =:campaignId', { campaignId: campaign.id })
            .select(['installment.id', 'installment.total_payable_amount'])
            .getOne();

        const igDeliverablesCount = campaign.ig_deliverables.length;
        const collabStatusCount = {
          hired: 0,
          applied: 0,
          selected: 0,
        };
        const contentReviewStatusCount = {
          Approved: 0,
          Pending: 0,
        };
        campaign.ig_deliverables.forEach((deliverable) => {
          deliverable.collabs.forEach((collab) => {
            collabStatusCount[collab.status]++;
          });
          deliverable.content_reviews.forEach((review) => {
            contentReviewStatusCount[review.status]++;
          });
        });
        const { ig_deliverables, campaign_product, ...rest } = campaign;
        const { product_images } = campaign_product;
        return {
          ...rest,
          totalPayable,
          igDeliverablesCount,
          collabStatusCount,
          contentReviewStatusCount,
          product_images,
          installment,
        };
      }),
    );
    return { campaignContentDetails, totalCampaignCount };
  }

  async findCampaignCreatedByMarketer(
    marketerUserId: number,
    campaignId: number,
  ) {
    const campaign = await this.campaignRepository
      .createQueryBuilder('campaign')
      .where('campaign.id =:campaignId', { campaignId })
      .leftJoinAndSelect('campaign.marketer', 'marketer')
      .leftJoinAndSelect('marketer.user', 'marketerUser')
      .andWhere('marketerUser.id =:marketerUserId', { marketerUserId })
      .getOne();
    if (campaign) {
      return true;
    } else {
      return false;
    }
  }

  async findContentRequestByCampaignId(
    campaign_id: number,
    limit: number,
    skip: number,
  ) {
    const contentQuery = this.campaignDeliverableContentStatusRepository
      .createQueryBuilder('contentStatus')
      .leftJoinAndSelect('contentStatus.deliverable', 'contentDeliverable')
      .leftJoinAndSelect('contentStatus.content', 'contentImages')
      .leftJoinAndSelect('contentStatus.collabDetail', 'collabDetail')
      .leftJoinAndSelect('collabDetail.influencer', 'influencer')
      .leftJoinAndSelect('influencer.user', 'influencerUser')
      .leftJoinAndSelect('collabDetail.campaign', 'campaign')
      .where('campaign.id =:campaign_id', { campaign_id })
      .andWhere('contentStatus.status =:contentStatus', {
        contentStatus: campaignDeliverablesStatusEnum.Pending,
      })
      .select([
        'contentStatus.id',
        'contentStatus.status',
        'contentDeliverable.id',
        'contentDeliverable.media_type',
        'contentDeliverable.deliverable_name',
        'contentDeliverable.deliverable_descriptions',
        'collabDetail.id',
        'influencer.id',
        'influencerUser.first_name',
        'influencerUser.last_name',
        'campaign.id',
        'campaign.campaign_name',
        'campaign.platform',
        'contentImages.img_name',
        'contentImages.img_url',
        'contentImages.is_active',
      ]);
    const content = await contentQuery.skip(skip).take(limit).getMany();
    const contentCount = await contentQuery.getCount();
    return { content, contentCount };
  }

  async findContentCanReviewByMarketer(
    marketerUserId: number,
    contentId: number,
  ) {
    return await this.campaignDeliverableContentStatusRepository
      .createQueryBuilder('content')
      .where('content.id =:contentId', { contentId })
      .leftJoinAndSelect('content.collabDetail', 'collabDetail')
      .leftJoinAndSelect('collabDetail.campaign', 'campaign')
      .leftJoinAndSelect('campaign.marketer', 'marketer')
      .leftJoinAndSelect('marketer.user', 'marketerUser')
      .andWhere('marketerUser.id =:marketerUserId', { marketerUserId })
      .getOne();
  }
  async findContentByIdForReview(contentId: number) {
    return await this.campaignDeliverableContentStatusRepository
      .createQueryBuilder('contentStatus')
      .where('contentStatus.id =:contentId', { contentId })
      .leftJoinAndSelect('contentStatus.deliverable', 'contentDeliverable')
      .leftJoinAndSelect('contentStatus.content', 'content')
      .leftJoinAndSelect('contentStatus.collabDetail', 'collabDetail')
      .leftJoinAndSelect('collabDetail.influencer', 'influencer')
      .leftJoinAndSelect('influencer.user', 'influencerUser')
      .leftJoinAndSelect('influencer.instagram', 'instagram')
      .leftJoinAndSelect('collabDetail.campaign', 'campaign')
      .select([
        'contentStatus.id',
        'contentStatus.status',
        'contentStatus.deliverable_note',
        'contentDeliverable.id',
        'contentDeliverable.deliverable_name',
        'contentDeliverable.deliverable_descriptions',
        'collabDetail.id',
        'influencer.id',
        'instagram.id',
        'instagram.followers',
        'instagram.profile_picture_url',
        'instagram.instagram_name',
        'instagram.username',
        'campaign.id',
        'campaign.campaign_name',
        'campaign.platform',
        'campaign.campaign_description',
        'content.id',
        'content.img_name',
        'content.img_url',
      ])
      .getOne();
  }

  async updateContentStatusByContentId(
    contentId: number,
    updateContentStatus: UpdateContentStatusDto,
  ) {
    const updatedContent =
      await this.campaignDeliverableContentStatusRepository.update(
        { id: contentId },
        {
          status: updateContentStatus.status,
          deliverable_note: updateContentStatus.deliverable_note,
        },
      );
    console.log('updated Content:', updatedContent);
    return true;
  }

  async findInstallmentPaymentById(
    installmentId: number,
    marketerUserId: number,
  ) {
    return await this.campaignPaymentMarketerInstalmentRepository
      .createQueryBuilder('installment')
      .where('installment.id =:installmentId', { installmentId })
      .leftJoinAndSelect('installment.campaign', 'campaign')
      .leftJoinAndSelect('campaign.marketer', 'marketer')
      .leftJoinAndSelect('marketer.user', 'user', 'user.id =:marketerUserId', {
        marketerUserId,
      })
      .select([
        'installment.id',
        'installment.total_payable_amount',
        'installment.total_amount',
        'installment.tds',
        'installment.gst',
        'installment.sgst',
        'installment.first_instalment',
        'installment.second_instalment',
        'installment.first_instalment_date',
        'installment.second_instalment_date',
        'installment.is_first_instalment_paid',
        'installment.is_second_instalment_paid',
      ])
      .getOne();
  }
}
