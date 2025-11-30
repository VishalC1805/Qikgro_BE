import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FileGetUrlService } from 'src/file-uploader/services/file-get-url/file-get-url.service';
import { Influencer } from 'src/typeorm/influencer/influencer.entity';
import {
  Campaign,
  CampaignSize,
  CampaignStatusEnum,
  PlatformEnum,
} from 'src/typeorm/marketer/campaign.entity';
import {
  CampaignCollaborationStatus,
  marketerCampaignStatus,
} from 'src/typeorm/marketer/campaign_collaborations_status.entity';
import { CampaignIgDeliverables } from 'src/typeorm/campaign_report/campaignIgDeliverables.entity';
import { removeTimestamp } from 'src/utils/helpers/removeTimeStamp';
import { In, Repository } from 'typeorm';
import {
  CampaignDeliverableContentStatus,
  campaignDeliverablesStatusEnum,
} from 'src/typeorm/campaignDeliverableStatus.entity';
import { ImagesPicture } from 'src/typeorm/imagesPicture.entity';
import { CampaignInfluencerAgreement } from 'src/typeorm/campaign_report/campaignAgreement.entity';

@Injectable()
export class CampaignsService {
  constructor(
    @Inject('FILE_GET_SERVICES')
    private readonly fileGetUrlService: FileGetUrlService,

    @InjectRepository(Campaign)
    private readonly campaignRepository: Repository<Campaign>,

    @InjectRepository(CampaignCollaborationStatus)
    private readonly campaignCollaborationRepository: Repository<CampaignCollaborationStatus>,

    @InjectRepository(CampaignIgDeliverables)
    private readonly campaignIgDeliverablesRepository: Repository<CampaignIgDeliverables>,

    @InjectRepository(CampaignDeliverableContentStatus)
    private readonly campaignDeliverableContentStatusRepository: Repository<CampaignDeliverableContentStatus>,

    @InjectRepository(ImagesPicture)
    private readonly imagesPictureRepository: Repository<ImagesPicture>,

    @InjectRepository(CampaignInfluencerAgreement)
    private readonly campaignInfluencerAgreementRepository: Repository<CampaignInfluencerAgreement>,
  ) {}

  async getCampaignById(id: number) {
    return await this.campaignRepository.findOne({ where: { id } });
  }

  async applyCampaignStatus(campaign_Id: Campaign, influencer: Influencer) {
    const status = this.campaignCollaborationRepository.create({
      campaign: campaign_Id,
      influencer: influencer,
      status: marketerCampaignStatus.APPLIED,
    });
    return await this.campaignCollaborationRepository.save(status);
  }

  async getCampaignStatusByInfluencerId(id: number, campaign_Id: number) {
    return await this.campaignCollaborationRepository.findOne({
      where: { influencer: { id }, campaign: { id: campaign_Id } },
    });
  }
  async geActiveCampaignTotalCount(status): Promise<number> {
    return await this.campaignRepository.count({
      where: {
        status,
      },
    });
  }

  async getInfluencerAllCollaborationCount(influencer_id: number) {
    const collabs = await this.campaignCollaborationRepository.find({
      where: { influencer: { id: influencer_id } },
    });

    const collaborationStatus = {
      All: 0,
      applied: 0,
      selected: 0,
      hired: 0,
      completed: 0,
      rejected: 0,
    };
    collabs.forEach((obj) => {
      collaborationStatus.All++;
      collaborationStatus[obj.status]++;
    });
    const resultObject = {
      all: collaborationStatus.All,
      applied: collaborationStatus.applied,
      selected: collaborationStatus.selected,
      hired: collaborationStatus.hired,
      completed: collaborationStatus.completed,
      rejected: collaborationStatus.rejected,
    };
    return resultObject;
  }

  async getInfluencerAllCollabs(
    influencer_id: number,
    skip: number,
    limit: number,
  ) {
    const collabs = await this.campaignCollaborationRepository
      .createQueryBuilder('collab')
      .leftJoinAndSelect('collab.campaign', 'campaign')
      .leftJoinAndSelect('campaign.campaign_product', 'campaign_product')
      .leftJoinAndSelect('campaign_product.product_images', 'product_images')
      .where('collab.influencer.id = :influencerId', {
        influencerId: influencer_id,
      })
      .skip(skip)
      .take(limit)
      .select([
        'collab.id',
        'collab.status',
        'collab.campaign',
        'campaign.campaign_name',
        'campaign.id',
        'campaign.compensation_type',
        'campaign.platform',
        'campaign_product.id',
      ])
      .addSelect([
        'product_images.id',
        'product_images.img_name',
        'product_images.img_url',
      ])
      .addOrderBy('product_images.id', 'DESC')
      .getMany();

    return collabs;
  }

  async getInfluencerAllCollabsByStatus(
    influencer_id: number,
    skip: number,
    limit: number,
    status,
  ) {
    const collabs = await this.campaignCollaborationRepository
      .createQueryBuilder('collab')
      .leftJoinAndSelect('collab.campaign', 'campaign')
      .leftJoinAndSelect('campaign.campaign_product', 'campaign_product')
      .leftJoinAndSelect('campaign_product.product_images', 'product_images')
      .where('collab.influencer.id = :influencerId', {
        influencerId: influencer_id,
      })
      .andWhere('collab.status = :status', { status: status })
      .skip(skip)
      .take(limit)
      .select([
        'collab.id',
        'collab.status',
        'collab.campaign',
        'campaign.campaign_name',
        'campaign.id',
        'campaign.compensation_type',
        'campaign.platform',
        'campaign_product.id',
      ])
      .addSelect([
        'product_images.id',
        'product_images.img_name',
        'product_images.img_url',
      ])
      .addOrderBy('product_images.id', 'DESC')
      .getMany();

    return collabs;
  }

  async getInfluencerCollabsCount(influencer_id: number) {
    const collabs = await this.campaignCollaborationRepository.find({
      where: { influencer: { id: influencer_id } },
    });
    return collabs.length;
  }

  async getInfluencerCollabsCountByStatus(influencer_id: number, status) {
    const collabs = await this.campaignCollaborationRepository.find({
      where: { influencer: { id: influencer_id }, status: status },
    });
    return collabs.length;
  }

  async getCollabStatusOfCampaignWithInfluencerId(
    influencer_id: number,
    campaign_id: number,
  ) {
    return await this.campaignCollaborationRepository.findOne({
      where: {
        influencer: { id: influencer_id },
        campaign: { id: campaign_id },
      },
    });
  }

  async getCampaignsByPages(skip: number, limit: number, sort, platform) {
    const campaigns = await this.campaignRepository.find({
      skip: skip,
      take: limit,
      where: {
        status: CampaignStatusEnum.Active,
        platform: platform,
      },
      order: { is_active_at: sort },
      relations: [
        'campaign_product',
        'campaign_product.product_images',
        'youtube_deliverables',
        'instagram_deliverables',
        'niches_category',
        'campaign_event_dates',
        'influencer_category',
        'number_of_influencer',
      ],
      select: [
        'id',
        'campaign_name',
        'platform',
        'compensation_type',
        'campaign_product',
        'is_active_at',
        'status',
      ],
    });
    const mappedCampaigns = await Promise.all(
      campaigns.map(async (campaign) => {
        const commonMapping = {
          campaign_product: {
            product_images: await Promise.all(
              campaign.campaign_product.product_images
                .filter((image) => image.is_active === true)
                .map(async (image) => ({
                  id: image.id,
                  img_url:
                    await this.fileGetUrlService.getProfileImagesUrlFromS3(
                      image.img_name,
                    ),
                })),
            ),
          },
        };
        if (
          campaign.platform === PlatformEnum.Instagram &&
          campaign.instagram_deliverables
        ) {
          return {
            ...campaign,
            instagram_deliverables: {
              id: campaign.instagram_deliverables.id || null,
              reels: campaign.instagram_deliverables.reels || null,
              story_with_link:
                campaign.instagram_deliverables.story_with_link || null,
              video_post: campaign.instagram_deliverables.video_post || null,
              static_post: campaign.instagram_deliverables.static_post || null,
            },
            ...commonMapping,
          };
        } else if (
          campaign.platform === PlatformEnum.Youtube &&
          campaign.youtube_deliverables
        ) {
          return {
            ...campaign,
            youtube_deliverables: {
              id: campaign.youtube_deliverables.id || null,
              dedicated_video:
                campaign.youtube_deliverables.dedicated_video || null,
              integrated_video:
                campaign.youtube_deliverables.integrated_video || null,
              shorts: campaign.youtube_deliverables.shorts || null,
            },
            ...commonMapping,
          };
        }
      }),
    );
    return mappedCampaigns;
  }

  async findIsCampaignIsActive(campaignId: number) {
    const campaign = await this.campaignRepository
      .createQueryBuilder('campaign')
      .leftJoinAndSelect('campaign.campaign_event_dates', 'eventDates')
      .where('campaign.id =:campaignId', { campaignId })
      .select([
        'campaign.id',
        'campaign.status',
        'eventDates.approve_influencer_last_date',
      ])
      .getOne();

    if (!campaign) {
      throw new HttpException('Campaign Not found', HttpStatus.NOT_FOUND);
    }

    const currentDate = new Date();
    const ApproveDate = new Date(
      campaign.campaign_event_dates.approve_influencer_last_date,
    );

    if (
      campaign.status === CampaignStatusEnum.Active &&
      currentDate < ApproveDate
    ) {
      return true;
    } else {
      return false;
    }
  }

  async getCampaignDetailsWithId(id: number) {
    const campaignData = await this.campaignRepository.findOne({
      where: {
        id: id,
        status: CampaignStatusEnum.Active,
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
        'influencer_gender',
        'platform',
        'compensation_type',
        'campaign_product',
        'created_at',
        'campaign_description',
        'collaboration',
        'influencer_category',
      ],
    });
    type Status = 'applied' | 'reject' | 'selected';

    if (campaignData && campaignData.collaboration) {
      const campaignUserApplied = campaignData.collaboration.reduce(
        (acc: Record<Status, number>, obj: { id: number; status: string }) => {
          if (obj.status === 'applied' || obj.status === 'selected') {
            if (acc[obj.status]) {
              acc[obj.status]++;
            } else {
              acc[obj.status] = 1;
            }
          }
          return acc;
        },
        {} as Record<Status, number>,
      );
      const { collaboration, ...restCampaign } = campaignData;
      const userCollabCount = {
        applied: campaignUserApplied.applied || 0,
        selected: campaignUserApplied.selected || 0,
      };
      const campaign = removeTimestamp(restCampaign);
      return { userCollabCount, campaign };
    }

    const userCollabCount = {
      applied: 0,
      selected: 0,
    };
    const campaign = removeTimestamp(campaignData);
    return { userCollabCount, campaign };
  }

  async getCampaignWithInfluencerCollab(
    campaignId: number,
    influencerId: number,
  ) {
    try {
      const campaign = await this.campaignRepository.findOne({
        where: {
          id: campaignId,
          status: In([
            CampaignStatusEnum.Active,
            CampaignStatusEnum.Live,
            CampaignStatusEnum.Completed,
          ]),
          collaboration: { influencer: { id: influencerId } },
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
          'locations',
          'ig_deliverables',
          'languages',
          'collaboration',
        ],
        select: [
          'id',
          'campaign_name',
          'instagram_handle',
          'platform',
          'compensation_type',
          'campaign_product',
          'influencer_gender',
          'created_at',
          'campaign_description',
          'ig_deliverables',
          'collaboration',
        ],
      });
      return campaign;
    } catch (error) {
      console.log('error:', error);
    }
  }

  async findCampaignContentDeliverable(id: number) {
    return await this.campaignIgDeliverablesRepository
      .createQueryBuilder('campaignIgDeliverable')
      .where('campaignIgDeliverable.id = :id', { id })
      .leftJoinAndSelect('campaignIgDeliverable.campaign', 'campaign')
      .leftJoinAndSelect(
        'campaignIgDeliverable.content_reviews',
        'content_reviews',
      )
      .select([
        'campaignIgDeliverable.id',
        'campaignIgDeliverable.media_type',
        'campaignIgDeliverable.deliverable_name',
        'campaignIgDeliverable.deliverable_descriptions',
        'campaign.id',
        'campaign.campaign_name',
        'campaign.campaign_description',
        'content_reviews',
      ])
      .getOne();
  }

  async findInfluencerCollaborationWithCampaign(
    user_id: number,
    campaignIgDeliverable_id: number,
  ) {
    const campaignIgDeliverable = await this.campaignIgDeliverablesRepository
      .createQueryBuilder('campaignIgDeliverable')
      .leftJoinAndSelect('campaignIgDeliverable.campaign', 'campaign')
      .leftJoinAndSelect('campaign.collaboration', 'collaboration')
      .leftJoinAndSelect('collaboration.influencer', 'influencer')
      .leftJoinAndSelect('influencer.user', 'user')
      .where('campaignIgDeliverable.id =:campaignIgDeliverable_id', {
        campaignIgDeliverable_id,
      })
      .andWhere('collaboration.status =:status', {
        status: marketerCampaignStatus.HIRED,
      })
      .andWhere('user.id =:user_id', { user_id })
      .select([
        'campaignIgDeliverable.id',
        'campaign.id',
        'collaboration.id',
        'collaboration.status',
        'influencer.id',
        'user.id',
      ])
      .getOne();

    return campaignIgDeliverable;
  }

  async saveCampaignDeliverableContent(
    image_id: number,
    campaignIgDeliverable_id: number,
    campaignCollaborationStatus_id: number,
  ) {
    const igDeliverable = await this.campaignIgDeliverablesRepository.findOne({
      where: { id: campaignIgDeliverable_id },
    });
    const collabStatus = await this.campaignCollaborationRepository.findOne({
      where: {
        id: campaignCollaborationStatus_id,
      },
    });
    const contentImage = await this.imagesPictureRepository.findOne({
      where: {
        id: image_id,
      },
    });

    if (!igDeliverable) {
      throw new Error('Deliverable content not found');
    }
    if (!collabStatus) {
      throw new Error('One or more entities could not be found');
    }
    if (!contentImage) {
      throw new Error('content deliverable Post not uploaded');
    }
    const createCampaignDeliverable =
      this.campaignDeliverableContentStatusRepository.create({
        status: campaignDeliverablesStatusEnum.Pending,
        deliverable: igDeliverable,
        collabDetail: collabStatus,
        content: contentImage,
        isActive: true,
      });
    return await this.campaignDeliverableContentStatusRepository.save(
      createCampaignDeliverable,
    );
  }

  async findIsCampaignDeliverablePending(
    campaignIgDeliverable_id: number,
    campaignCollaborationStatus_id: number,
  ) {
    return await this.campaignDeliverableContentStatusRepository.findOne({
      where: {
        deliverable: { id: campaignIgDeliverable_id },
        collabDetail: { id: campaignCollaborationStatus_id },
        status: campaignDeliverablesStatusEnum.Pending,
      },
    });
  }

  async addCampaignIgDeliverables(
    campaignId: number,
    ig_deliverables: CampaignCollaborationStatus,
  ) {
    const igDeliverables = await this.campaignIgDeliverablesRepository.find({
      where: { campaign: { id: campaignId } },
    });
    console.log('data ig Deliverables i think array type', igDeliverables);
  }

  //mobile

  //
  /**
   * getCampaignsForMarketplace
   * this is for get 12 latest campaigns api
   * @returns campaigns
   */
  async getCampaignsForMarketplace(
    skip: number,
    limit: number,
    sortCampaign: 'ASC' | 'DESC',
  ) {
    let campaign = this.campaignRepository
      .createQueryBuilder('campaign')
      .leftJoinAndSelect('campaign.marketer', 'marketer')
      .leftJoinAndSelect('marketer.brand_details', 'brand_details')
      .leftJoinAndSelect('marketer.company_logo', 'companyLogo')
      .leftJoinAndSelect('campaign.campaign_product', 'product')
      .leftJoinAndSelect('product.product_images', 'product_images')
      .leftJoinAndSelect('campaign.niches_category', 'niches_category')
      .where('campaign.status = :status', { status: CampaignStatusEnum.Active })
      .andWhere('campaign.campaign_size =:campaignSize', {
        campaignSize: CampaignSize.brand_collab,
      })
      .orderBy('campaign.is_active_at', sortCampaign)
      .skip(skip)
      .take(limit)
      .select([
        'campaign.id',
        'campaign.campaign_name',
        'campaign.status',
        'campaign.is_active_at',
        'campaign.platform',
        'campaign.compensation_type',
        'marketer.id',
        'brand_details.id',
        'product.id',
        'brand_details.brand_name',
        'niches_category.id',
        'niches_category.niche_name',
        'product_images.id',
        'product_images.img_url',
        'product_images.img_name',
        'companyLogo.id',
        'companyLogo.img_url',
        'companyLogo.img_name',
      ]);

    const campaignDetails = await campaign.getMany();
    const campaignCount = await campaign.getCount();
    return { campaignDetails, campaignCount };
  }
  async getSmallCampaignsForMarketplace(
    skip: number,
    limit: number,
    sortCampaign: 'ASC' | 'DESC',
  ) {
    let campaign = this.campaignRepository
      .createQueryBuilder('campaign')
      .leftJoinAndSelect('campaign.marketer', 'marketer')
      .leftJoinAndSelect('marketer.brand_details', 'brand_details')
      .leftJoinAndSelect('marketer.company_logo', 'companyLogo')
      .leftJoinAndSelect('campaign.campaign_product', 'product')
      .leftJoinAndSelect('product.product_images', 'product_images')
      .leftJoinAndSelect('campaign.niches_category', 'niches_category')
      .where('campaign.status = :status', { status: CampaignStatusEnum.Active })
      .andWhere('campaign.campaign_size =:campaignSize', {
        campaignSize: CampaignSize.deals_from_small_businesses,
      })
      .orderBy('campaign.is_active_at', sortCampaign)
      .skip(skip)
      .take(limit)
      .select([
        'campaign.id',
        'campaign.campaign_name',
        'campaign.status',
        'campaign.is_active_at',
        'campaign.platform',
        'campaign.compensation_type',
        'marketer.id',
        'brand_details.id',
        'product.id',
        'brand_details.brand_name',
        'niches_category.id',
        'niches_category.niche_name',
        'product_images.id',
        'product_images.img_url',
        'product_images.img_name',
        'companyLogo.id',
        'companyLogo.img_url',
        'companyLogo.img_name',
      ]);

    const campaignDetails = await campaign.getMany();
    const campaignCount = await campaign.getCount();
    return { campaignDetails, campaignCount };
  }
  async getCuratedCampaignsForMarketplace(
    skip: number,
    limit: number,
    sortCampaign: 'ASC' | 'DESC',
  ) {
    let campaign = this.campaignRepository
      .createQueryBuilder('campaign')
      .leftJoinAndSelect('campaign.marketer', 'marketer')
      .leftJoinAndSelect('marketer.brand_details', 'brand_details')
      .leftJoinAndSelect('marketer.company_logo', 'companyLogo')
      .leftJoinAndSelect('campaign.campaign_product', 'product')
      .leftJoinAndSelect('product.product_images', 'product_images')
      .leftJoinAndSelect('campaign.niches_category', 'niches_category')
      .where('campaign.status = :status', { status: CampaignStatusEnum.Active })
      .andWhere('campaign.campaign_size =:campaignSize', {
        campaignSize: CampaignSize.curated_collab,
      })
      .orderBy('campaign.is_active_at', sortCampaign)
      .skip(skip)
      .take(limit)
      .select([
        'campaign.id',
        'campaign.campaign_name',
        'campaign.status',
        'campaign.is_active_at',
        'campaign.platform',
        'campaign.compensation_type',
        'marketer.id',
        'brand_details.id',
        'product.id',
        'brand_details.brand_name',
        'niches_category.id',
        'niches_category.niche_name',
        'product_images.id',
        'product_images.img_url',
        'product_images.img_name',
        'companyLogo.id',
        'companyLogo.img_url',
        'companyLogo.img_name',
      ]);

    const campaignDetails = await campaign.getMany();
    const campaignCount = await campaign.getCount();
    return { campaignDetails, campaignCount };
  }
  async getPopularBrandDealsCampaignsForMarketplace(
    skip: number,
    limit: number,
    sortCampaign: 'ASC' | 'DESC',
  ) {
    let campaign = this.campaignRepository
      .createQueryBuilder('campaign')
      .leftJoinAndSelect('campaign.marketer', 'marketer')
      .leftJoinAndSelect('marketer.brand_details', 'brand_details')
      .leftJoinAndSelect('marketer.company_logo', 'companyLogo')
      .leftJoinAndSelect('campaign.campaign_product', 'product')
      .leftJoinAndSelect('product.product_images', 'product_images')
      .leftJoinAndSelect('campaign.niches_category', 'niches_category')
      .where('campaign.status = :status', { status: CampaignStatusEnum.Active })
      .andWhere('campaign.campaign_size =:campaignSize', {
        campaignSize: CampaignSize.top_deals_from_popular_brands,
      })
      .orderBy('campaign.is_active_at', sortCampaign)
      .skip(skip)
      .take(limit)
      .select([
        'campaign.id',
        'campaign.campaign_name',
        'campaign.status',
        'campaign.is_active_at',
        'campaign.platform',
        'campaign.compensation_type',
        'marketer.id',
        'brand_details.id',
        'product.id',
        'brand_details.brand_name',
        'niches_category.id',
        'niches_category.niche_name',
        'product_images.id',
        'product_images.img_url',
        'product_images.img_name',
        'companyLogo.id',
        'companyLogo.img_url',
        'companyLogo.img_name',
      ]);

    const campaignDetails = await campaign.getMany();
    const campaignCount = await campaign.getCount();
    return { campaignDetails, campaignCount };
  }
  async getCampaignForMobileWithFilter(
    skip: number,
    limit: number,
    filterConfig: {
      campaign_name?: string;
      niche_id?: number;
      city_id?: number;
      state?: string;
      platform?: string;
    },
  ) {
    let campaign = this.campaignRepository
      .createQueryBuilder('campaign')
      .leftJoinAndSelect('campaign.niches_category', 'niches_category')
      .leftJoinAndSelect('campaign.campaign_product', 'campaign_product')
      .leftJoinAndSelect('campaign_product.product_images', 'product_images')
      .leftJoinAndSelect(
        'campaign.number_of_influencer',
        'number_of_influencer',
      )
      .leftJoinAndSelect('campaign.locations', 'locations')
      .leftJoinAndSelect(
        'campaign.campaign_event_dates',
        'campaign_event_dates',
      )
      .andWhere('campaign.status = :status', {
        status: CampaignStatusEnum.Active,
      })
      .skip(skip)
      .take(limit)
      .orderBy('campaign_event_dates.approve_influencer_last_date', 'DESC')
      .select([
        'campaign.id',
        'campaign.campaign_name',
        'campaign.status',
        'campaign.is_active_at',
        'campaign.platform',
        'campaign.compensation_type',
        'campaign.instagram_handle',
        'niches_category.id',
        'niches_category.niche_name',
        'campaign_product.id',
        'product_images.id',
        'product_images.img_name',
        'product_images.img_url',
        'locations.id',
        'locations.location_title',
        'locations.location_description',
        'number_of_influencer.id',
        'number_of_influencer.influencer_count_title',
        'campaign_event_dates.application_start_date',
        'campaign_event_dates.approve_influencer_last_date',
      ]);
    if (filterConfig.platform === 'instagram') {
      campaign = campaign.andWhere('campaign.platform =:platform', {
        platform: PlatformEnum.Instagram,
      });
    }
    if (filterConfig.platform === 'youtube') {
      campaign = campaign.andWhere('campaign.platform =:platform', {
        platform: PlatformEnum.Youtube,
      });
    }

    if (filterConfig.campaign_name) {
      campaign = campaign.andWhere(
        'campaign.campaign_name LIKE :campaignName',
        { campaignName: `%${filterConfig.campaign_name}` },
      );
    }
    if (filterConfig.state) {
      campaign = campaign.andWhere(
        'locations.location_description LIKE :state',
        { state: `%${filterConfig.state}` },
      );
    }
    if (filterConfig.city_id) {
      campaign = campaign.andWhere('locations.id = :locationId', {
        locationId: filterConfig.city_id,
      });
    }
    if (filterConfig.niche_id) {
      campaign = campaign.andWhere('niches_category.id = :nicheId', {
        nicheId: filterConfig.niche_id,
      });
    }

    const campaignDetails = await campaign.getMany();
    const campaignCount = await campaign.getCount();
    return { campaignDetails, campaignCount };
  }

  async getAllInfluencerCampaignsByUserId(
    user_id: number,
    status:
      | 'all'
      | 'applied'
      | 'selected'
      | 'hired'
      | 'completed'
      | 'rejected' = 'applied',
    skip: number,
    limit: number,
  ) {
    console.log('data1');
    const collabs = await this.campaignCollaborationRepository
      .createQueryBuilder('collab')
      .leftJoinAndSelect('collab.influencer', 'influencer')
      .leftJoinAndSelect('influencer.user', 'user')
      .where('user.id = :user_id', { user_id })
      .getMany();
    const collaborationStatus = {
      All: 0,
      applied: 0,
      selected: 0,
      hired: 0,
      completed: 0,
      rejected: 0,
    };
    console.log('data2');
    collabs.forEach((obj) => {
      collaborationStatus.All++;
      collaborationStatus[obj.status]++;
    });
    const navCampaignCollaborationStatusCode = {
      all: collaborationStatus.All,
      applied: collaborationStatus.applied,
      selected: collaborationStatus.selected,
      hired: collaborationStatus.hired,
      completed: collaborationStatus.completed,
      rejected: collaborationStatus.rejected,
    };
    console.log('data3');
    let collabQuery = this.campaignCollaborationRepository
      .createQueryBuilder('collab')
      .leftJoinAndSelect('collab.campaign', 'campaign')
      .leftJoinAndSelect('campaign.campaign_product', 'campaign_product')
      .leftJoinAndSelect('campaign.niches_category', 'niches_category')
      .leftJoinAndSelect(
        'campaign.number_of_influencer',
        'number_of_influencer',
      )
      .leftJoinAndSelect(
        'campaign.campaign_event_dates',
        'campaign_event_dates',
      )
      .leftJoinAndSelect('campaign_product.product_images', 'product_images')
      .leftJoinAndSelect('collab.influencer', 'influencer')
      .leftJoinAndSelect('influencer.user', 'user')
      .leftJoinAndSelect('campaign.locations', 'locations')
      .where('user.id = :user_id', { user_id })
      .skip(skip)
      .take(limit)
      .select([
        'collab.id',
        'collab.status',
        'campaign.id',
        'campaign.campaign_name',
        'campaign.status',
        'campaign.is_active_at',
        'campaign.platform',
        'campaign.compensation_type',
        'campaign.instagram_handle',
        'niches_category.id',
        'niches_category.niche_name',
        'campaign_product.id',
        'product_images.id',
        'product_images.img_name',
        'product_images.img_url',
        'number_of_influencer.id',
        'number_of_influencer.influencer_count_title',
        'campaign_event_dates.application_start_date',
        'campaign_event_dates.approve_influencer_last_date',
        'locations.id',
        'locations.location_description',
        'locations.location_title',
      ]);

    console.log('data4');
    let collabsData = [];
    let totalCount: number = 0;

    if (status === 'all' || !status) {
      console.log('data in');
      [collabsData, totalCount] = await collabQuery.getManyAndCount();
      console.log(collabsData, totalCount);
    } else {
      console.log('dataout');
      [collabsData, totalCount] = await collabQuery
        .andWhere('collab.status = :status', { status: status })
        .getManyAndCount();
    }
    return { navCampaignCollaborationStatusCode, collabsData, totalCount };
  }

  async findAgreementForInfluencerForCampaign(
    influencerId: number,
    campaignId: number,
  ) {
    try {
      const agreement = await this.campaignInfluencerAgreementRepository
        .createQueryBuilder('agreement')
        .leftJoinAndSelect('agreement.collaborations', 'collaboration')
        .leftJoinAndSelect('collaboration.influencer', 'influencer')
        .leftJoinAndSelect('collaboration.campaign', 'campaign')
        .where('influencer.id =:influencerId', { influencerId })
        .andWhere('campaign.id =:campaignId', { campaignId })
        .getOne();
      return !!agreement;
    } catch (error) {
      console.log(error);
      return false;
    }
  }

  async findCampaignAgreementForInfluencer(
    campaignId: number,
    collabId: number,
  ) {
    const campaignAgreement = await this.campaignRepository
      .createQueryBuilder('campaign')
      .where('campaign.id =:campaignId', { campaignId })
      .leftJoinAndSelect(
        'campaign.collaboration',
        'collab',
        'collab.id =:collabId',
        { collabId },
      )
      .leftJoinAndSelect('campaign.campaign_event_dates', 'campaignEventDates')
      .leftJoinAndSelect('collab.influencer', 'influencer')
      .leftJoinAndSelect('influencer.instagram', 'instagramDetails')
      .leftJoinAndSelect('influencer.user', 'userInfluencer')
      .leftJoinAndSelect('influencer.addresses', 'influencerAddress')
      .leftJoinAndSelect('campaign.marketer', 'marketer')
      .leftJoinAndSelect('marketer.brand_details', 'brand_details')
      .leftJoinAndSelect('marketer.user', 'userMarketer')
      .leftJoinAndSelect('marketer.city', 'marketerCity')
      .leftJoinAndSelect('collab.agreement', 'agreement')
      .leftJoinAndSelect('campaign.ig_deliverables', 'campaignIgDeliverables')
      .leftJoinAndSelect(
        'campaignIgDeliverables.collab_pricing',
        'deliverablesPricing',
      )
      .leftJoinAndSelect('deliverablesPricing.collab', 'deliverableCollab')
      .andWhere('deliverableCollab.id =:collabId', { collabId })
      .leftJoinAndSelect(
        'campaign.instagram_deliverables',
        'instagramDeliverables',
      )
      .select([
        'campaign.id',
        'campaign.campaign_name',
        'campaign.platform',
        'campaign.status',
        'campaignEventDates',
        'campaign.campaign_description',
        'collab',
        'influencer.id',
        'instagramDetails.instagram_name',
        'instagramDetails.username',
        'userInfluencer.id',
        'userInfluencer.first_name',
        'userInfluencer.last_name',
        'userInfluencer.email',
        'influencerAddress.landmark',
        'influencerAddress.city',
        'influencerAddress.state',
        'influencerAddress.pin_code',
        'deliverablesPricing.id',
        'deliverablesPricing.amount',
        'deliverablesPricing.content_verify_before',
        'deliverablesPricing.content_upload_date',
        'agreement',
        'marketer.id',
        'userMarketer.id',
        'userMarketer.first_name',
        'userMarketer.last_name',
        'userMarketer.email',
        'marketerCity.location_title',
        'marketerCity.location_description',
        'marketerCity.country',
        'brand_details.id',
        'brand_details.brand_name',
        'brand_details.designation',
        'campaignIgDeliverables.id',
        'campaignIgDeliverables.media_type',
        'campaignIgDeliverables.deliverable_name',
        'campaignIgDeliverables.deliverable_descriptions',
        'instagramDeliverables.reels',
        'instagramDeliverables.story_with_link',
        'instagramDeliverables.video_post',
        'instagramDeliverables.static_post',
      ])
      .getOne();

    if (campaignAgreement.status === CampaignStatusEnum.Active) {
      const {
        id,
        campaign_name,
        platform,
        campaign_description,
        collaboration,
        status,
        campaign_event_dates,
        marketer,
        ig_deliverables,
        instagram_deliverables,
      } = campaignAgreement;
      const data = {
        campaign_id: id,
        campaign_name,
        campaign_description,
        campaign_platform: platform,
        campaign_status: status,
        campaign_event_dates,
        instagram_deliverables,
        marketer: {
          id: marketer.id,
          brand_name: marketer.brand_details?.brand_name ?? null,
          marketer_designation: marketer.brand_details?.designation ?? null,
          marketer_name: `${marketer.user?.first_name ?? ''} ${
            marketer.user?.last_name ?? ''
          }`,
          marketer_email: marketer.user?.email ?? '',
          marketer_address: `${marketer.city?.location_title ?? ''}, ${
            marketer.city?.location_description ?? ''
          }, ${marketer.city?.country}`,
        },
        collaboration: collaboration[0],
        ig_deliverables: ig_deliverables.map((deliverablesIG) => {
          return {
            ...deliverablesIG,
            collab_pricing: deliverablesIG.collab_pricing[0],
          };
        }),
      };
      return data;
    } else {
      return false;
    }
  }
}
