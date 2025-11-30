import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { error } from 'console';
import { ReviewDetailDto } from 'src/admin/dtos/reviewDetails.dto';
import {
  InfluencerAccountManagerDto,
  MarketerAccountManagerDto,
} from 'src/admin/dtos/sortConfig.dto';
import { CampaignStatusEnum } from 'src/marketers/types';
import { Admin, AdminRoles } from 'src/typeorm/admin/admin.entity';
import {
  CampaignReviewDetails,
  ReviewStatus,
} from 'src/typeorm/admin/campaign_reviewed/campaign_reviewed_details.entity';
import { Geographic_location } from 'src/typeorm/geographic_location.entity';
import { Influencer } from 'src/typeorm/influencer/influencer.entity';
import { Campaign } from 'src/typeorm/marketer/campaign.entity';
import { Marketer } from 'src/typeorm/marketer/marketer.entity';
import { NichesCategories } from 'src/typeorm/niches_categories.entity';
import { Roles, User } from 'src/typeorm/user.entity';
import { In, Repository } from 'typeorm';
import { CreateEmployeeDto } from 'src/admin/dtos/createEmployee.dto';
import { encodedPassword } from 'src/utils/bcrypt';
import { Review, ReviewHeading } from 'src/typeorm/review.entity';
import { Addresses } from 'src/typeorm/addresses.entity';
import { AddressDto } from 'src/admin/dtos/address.dto';
import {
  EmployeeSatisfaction,
  SatisfactionScore,
} from 'src/typeorm/employeeSatisfaction.entity';
import { AppreciateMessageDto } from 'src/admin/dtos/appreciateMessage.dto';
import { Appreciation } from 'src/typeorm/appreciation.entity';
import { Blog, BlogCategory, BlogStatus } from 'src/typeorm/blog.entity';
import { CreateBlogDto } from 'src/admin/dtos/createBlog.dto';
import { ImagesPicture } from 'src/typeorm/imagesPicture.entity';
import { Attendance } from 'src/typeorm/attendance.entity';
import { AttendanceAndActivityDto } from 'src/admin/dtos/attendanceAndActivity.dto';
import { ActivityStatus } from 'src/typeorm/activityStatus.entity';
import { UpdateAdminProfileDto } from 'src/admin/dtos/updateAdminProfile.dto';
import { BankDetail } from 'src/typeorm/admin/bankDetails.entity';
import { MarketerTags, marketerTagsEnum } from 'src/typeorm/marketerTag.entity';
import { Languages } from 'src/typeorm/languages.entity';
import {
  campaignAccountManagerDto,
  CreateFeatureNewsDto,
} from 'src/admin/dtos/assignCampaignAccountManager.dto';
import { CompanySize, CompanySizeEnum } from 'src/typeorm/companySize.entity';
import {
  CampaignCollabContractDto,
  campaignCollabDeliverablePricing,
  CampaignInfluencerPricing,
  CampaignSizeDto,
  CompanySizeDto,
} from 'src/admin/dtos/marketerReview.dto';
import { Brand } from 'src/typeorm/brand.entity';
import { CampaignCollaborationPricing } from 'src/typeorm/marketer/campaign_collaborations_pricing.entity';
import {
  CampaignCollaborationStatus,
  marketerCampaignStatus,
} from 'src/typeorm/marketer/campaign_collaborations_status.entity';
import { CampaignIgDeliverables } from 'src/typeorm/campaign_report/campaignIgDeliverables.entity';
import { CampaignInfluencerAgreement } from 'src/typeorm/campaign_report/campaignAgreement.entity';
import { CreateAgreementDto } from 'src/admin/dtos/createAgrement.dto';
import {
  removeTimestamp,
  removeTimestampWithoutNull,
} from 'src/utils/helpers/removeTimeStamp';
import { filter } from 'rxjs';
import { CampaignPaymentMarketerInstalment } from 'src/typeorm/payment/camapign/installmentMarketer.entity';
import {
  getFifteenDaysAfterDate,
  getNextDay,
} from 'src/utils/helpers/timeStamp.utils';
import { CampaignPaymentInfluencerInstallment } from 'src/typeorm/payment/camapign/installmentInfluencer.entity';
import { FeatureNews } from 'src/typeorm/featureNews.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Admin)
    private readonly adminDataRepository: Repository<Admin>,
    @InjectRepository(Campaign)
    private readonly CampaignRepository: Repository<Campaign>,
    @InjectRepository(CampaignReviewDetails)
    private readonly campaignReviewRepository: Repository<CampaignReviewDetails>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Influencer)
    private readonly influencerRepository: Repository<Influencer>,
    @InjectRepository(Marketer)
    private readonly marketerRepository: Repository<Marketer>,
    @InjectRepository(NichesCategories)
    private readonly nicheCategoryRepository: Repository<NichesCategories>,
    @InjectRepository(Geographic_location)
    private readonly geographicLocationRepository: Repository<Geographic_location>,
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
    @InjectRepository(Addresses)
    private readonly addressRepository: Repository<Addresses>,
    @InjectRepository(EmployeeSatisfaction)
    private readonly employeeSatisfactionRepository: Repository<EmployeeSatisfaction>,
    @InjectRepository(Appreciation)
    private readonly appreciationRepository: Repository<Appreciation>,
    @InjectRepository(Blog)
    private readonly blogRepository: Repository<Blog>,
    @InjectRepository(Attendance)
    private readonly attendanceRepository: Repository<Attendance>,
    @InjectRepository(ActivityStatus)
    private readonly activityStatusRepository: Repository<ActivityStatus>,
    @InjectRepository(BankDetail)
    private readonly bankDetailsRepository: Repository<BankDetail>,
    @InjectRepository(EmployeeSatisfaction)
    private readonly satisfactionScoreRepository: Repository<EmployeeSatisfaction>,
    @InjectRepository(MarketerTags)
    private readonly marketerTagsRepository: Repository<MarketerTags>,
    @InjectRepository(Languages)
    private readonly languagesRepository: Repository<Languages>,
    @InjectRepository(CompanySize)
    private readonly companySizeRepository: Repository<CompanySize>,
    @InjectRepository(Brand)
    private readonly brandDetailsRepository: Repository<Brand>,
    @InjectRepository(CampaignCollaborationStatus)
    private readonly campaignCollaborationStatusRepository: Repository<CampaignCollaborationStatus>,
    @InjectRepository(CampaignCollaborationPricing)
    private readonly campaignCollaborationPricingRepository: Repository<CampaignCollaborationPricing>,
    @InjectRepository(CampaignIgDeliverables)
    private readonly campaignIgDeliverableRepository: Repository<CampaignIgDeliverables>,
    @InjectRepository(CampaignInfluencerAgreement)
    private readonly campaignInfluencerAgreementRepository: Repository<CampaignInfluencerAgreement>,
    @InjectRepository(FeatureNews)
    private readonly featureNewsRepository: Repository<FeatureNews>,
    @InjectRepository(CampaignPaymentMarketerInstalment)
    private readonly campaignPaymentMarketerInstalmentRepository: Repository<CampaignPaymentMarketerInstalment>,
    @InjectRepository(CampaignPaymentInfluencerInstallment)
    private readonly campaignPaymentInfluencerInstallmentRepository: Repository<CampaignPaymentInfluencerInstallment>,
    @InjectRepository(ImagesPicture)
    private readonly imagePictureRepository: Repository<ImagesPicture>,
  ) {}

  async getAdmins() {
    return await this.adminDataRepository.find();
  }

  async findAdminRoleByAdmin(user_id: number) {
    return await this.adminDataRepository.findOne({
      where: { user: { id: user_id } },
      select: ['id', 'admin_role'],
    });
  }

  async getCampaignForReview() {
    const campaignForReview = await this.CampaignRepository.createQueryBuilder(
      'campaign',
    )
      .where('campaign.status = :status', {
        status: CampaignStatusEnum.under_review, // change this draft to under_review
      })
      .leftJoinAndSelect('campaign.niches_category', 'niches_category')
      .leftJoinAndSelect(
        'campaign.campaign_event_dates',
        'campaign_event_dates',
      )
      .leftJoinAndSelect('campaign.marketer', 'marketer')
      .leftJoinAndSelect(
        'campaign.instagram_deliverables',
        'instagram_deliverables',
      )
      .leftJoinAndSelect(
        'campaign.youtube_deliverables',
        'youtube_deliverables',
      )
      .leftJoinAndSelect('campaign.campaign_product', 'campaign_product')
      .leftJoinAndSelect(
        'campaign.number_of_influencer',
        'number_of_influencer',
      )
      .leftJoinAndSelect('campaign.tentative_budget', 'tentative_budget')
      .leftJoinAndSelect('campaign.review_details', 'review_details')
      .leftJoinAndSelect('campaign_product.product_images', 'product_image')
      .getMany();

    return campaignForReview;
  }

  async getCampaignForReviewById(campaignId: number) {
    const campaignForReview = await this.CampaignRepository.createQueryBuilder(
      'campaign',
    )
      .where('campaign.status = :status', {
        status: CampaignStatusEnum.Draft, // change this draft to under_review
      })
      .andWhere('campaign.id = :id', { id: campaignId })
      .leftJoinAndSelect('campaign.niches_category', 'niches_category')
      .leftJoinAndSelect(
        'campaign.campaign_event_dates',
        'campaign_event_dates',
      )
      .leftJoinAndSelect('campaign.marketer', 'marketer')
      .leftJoinAndSelect(
        'campaign.instagram_deliverables',
        'instagram_deliverables',
      )
      .leftJoinAndSelect(
        'campaign.youtube_deliverables',
        'youtube_deliverables',
      )
      .leftJoinAndSelect('campaign.campaign_product', 'campaign_product')
      // .leftJoinAndSelect('campaign.locations', 'locations')
      // .leftJoinAndSelect(
      //   'campaign.influencer_locations',
      //   'influencer_locations',
      // )
      .leftJoinAndSelect(
        'campaign.number_of_influencer',
        'number_of_influencer',
      )
      .leftJoinAndSelect('campaign.tentative_budget', 'tentative_budget')
      .leftJoinAndSelect('campaign.review_details', 'review_details')
      .leftJoinAndSelect('campaign_product.product_images', 'product_image')
      .getOne();

    return campaignForReview;
  }

  async findCampaignByIDwithReview(campaignId: number) {
    return await this.CampaignRepository.createQueryBuilder('campaign')
      .leftJoinAndSelect('campaign.review_details', 'review_details')
      .where('campaign.id = :campaignId', { campaignId })
      .orderBy('review_details.created_at', 'DESC')
      .limit(1)
      .getOne();
  }

  async getNicheFormData() {
    return await this.nicheCategoryRepository.find({
      select: ['id', 'niche_name'],
      where: { is_active: true },
    });
  }

  async updateCampaignReviewDetails(
    campaign: Campaign,
    reviewDetailDto: ReviewDetailDto,
    admin: Admin,
  ) {
    const campaignId = campaign.id;
    const createReview = this.campaignReviewRepository.create({
      ...reviewDetailDto,
      campaign,
      reviewedBy: admin,
    });
    const saveReview = await this.campaignReviewRepository.save(createReview);
    if (reviewDetailDto.reviewed_status === ReviewStatus.APPROVED) {
      const updateResult = await this.CampaignRepository.createQueryBuilder(
        'campaign',
      )
        .update()
        .set({ status: CampaignStatusEnum.Active }) // Assuming CampaignStatusEnum.Active is the new status
        .where('campaign.id = :id', { id: campaignId })
        .execute();
      if (updateResult.affected > 0) {
        await this.CampaignRepository.createQueryBuilder('campaign')
          .relation('review_details')
          .of(campaign)
          .add(saveReview);
      }
      return true;
    } else if (reviewDetailDto.reviewed_status === ReviewStatus.REJECTED) {
      const updateResult = await this.CampaignRepository.createQueryBuilder(
        'campaign',
      )
        .update()
        .set({ status: CampaignStatusEnum.Draft }) // Assuming CampaignStatusEnum.Active is the new status
        .where('campaign.id = :id', { id: campaignId })
        .execute();
      if (updateResult.affected > 0) {
        await this.CampaignRepository.createQueryBuilder('campaign')
          .relation('review_details')
          .of(campaign)
          .add(saveReview);
      }
      return true;
    }
    return false;
  }

  async findCampaignById(id: number) {
    return await this.CampaignRepository.findOne({
      where: { id },
    });
  }

  async initializeAdmin(user: User) {
    const admin = this.adminDataRepository.create({
      user: user,
    });
    return await this.adminDataRepository.save(admin);
  }

  async findUserByIdForAdmin(id: number) {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['admin'],
    });
    return user;
  }

  async findCampaignIsAssignByToAM3(campaignId: number, adminId: number) {
    return await this.CampaignRepository.createQueryBuilder('campaign')
      .leftJoinAndSelect('campaign.AM3', 'am3')
      .leftJoinAndSelect('am3.user', 'adminUser')
      .where('campaign.id =:campaignId', { campaignId })
      .andWhere('adminUser.id=:adminId', { adminId })
      .getOne();
  }

  async findUserAndAdminProfileById(user_id: number) {
    const adminProfile = await this.adminDataRepository
      .createQueryBuilder('admin')
      .leftJoinAndSelect('admin.user', 'user')
      .where('user.id = :id', { id: user_id })
      .leftJoinAndSelect('user.profile_picture', 'profile_picture')
      .leftJoinAndSelect('admin.address', 'address')
      .leftJoinAndSelect('admin.hiring_status', 'hiring_status')
      .leftJoinAndSelect('admin.receivedAppreciations', 'receivedAppreciations')
      .leftJoinAndSelect('receivedAppreciations.appreciate_by', 'appreciate_by')
      .leftJoinAndSelect('appreciate_by.user', 'appreciate_byUser')
      .leftJoinAndSelect(
        'appreciate_byUser.profile_picture',
        'appreciate_byUser_profile',
      )
      .leftJoinAndSelect('admin.bankDetail', 'bankDetail')
      .select([
        'user.id',
        'user.first_name',
        'user.last_name',
        'user.email',
        'user.contact_number',
        'user.dob',
        'user.role',
        'user.gender',
        'admin.id',
        'admin.user_name',
        'admin.mobile_no',
        'profile_picture.id',
        'profile_picture.img_name',
        'profile_picture.img_url',
        'address.id',
        'address.house_no',
        'address.street',
        'address.landmark',
        'address.city',
        'address.state',
        'address.pin_code',
        'hiring_status.id',
        'hiring_status.designation',
        'hiring_status.startTime',
        'hiring_status.endTime',
        'receivedAppreciations.id',
        'receivedAppreciations.appreciate_message',
        'receivedAppreciations.created_at',
        'appreciate_by.id',
        'appreciate_byUser.id',
        'appreciate_byUser.first_name',
        'appreciate_byUser.last_name',
        'appreciate_byUser_profile.id',
        'appreciate_byUser_profile.img_name',
        'appreciate_byUser_profile.is_active',
        'appreciate_byUser_profile.img_url',
        'bankDetail',
      ])
      .orderBy('hiring_status.startTime', 'DESC')
      .getOne();

    const satisfaction_score = await this.employeeSatisfactionRepository
      .createQueryBuilder('satisfies')
      .leftJoinAndSelect('satisfies.admin', 'admin')
      .leftJoinAndSelect('admin.user', 'user')
      .where('user.id = :id', { id: user_id })
      .take(30)
      .select([
        'satisfies.id',
        'satisfies.satisfaction_score',
        'satisfies.created_at',
      ])
      .orderBy('satisfies.created_at', 'DESC')
      .getMany();

    const totalCount = satisfaction_score.length;
    const scorePercentages = {};

    satisfaction_score.forEach((obj) => {
      const score = obj.satisfaction_score;
      if (scorePercentages[score]) {
        scorePercentages[score]++;
      } else {
        scorePercentages[score] = 1;
      }
    });
    for (const score in scorePercentages) {
      scorePercentages[score] = Number(
        ((scorePercentages[score] / totalCount) * 100).toFixed(2),
      );
    }
    if (
      adminProfile.receivedAppreciations &&
      adminProfile.receivedAppreciations.length > 0
    ) {
      const transformedData = adminProfile.receivedAppreciations.map(
        (appreciation) => {
          // Find the active profile picture
          const activeProfilePicture =
            appreciation.appreciate_by.user.profile_picture.find(
              (picture) => picture.is_active === true,
            ) ?? {
              img_name: 'user',
              img_url: 'vfhrt',
            };

          return {
            id: appreciation.id,
            appreciate_message: appreciation.appreciate_message,
            created_at: appreciation.created_at,
            appreciate_by: {
              id: appreciation.appreciate_by.id,
              first_name: appreciation.appreciate_by.user.first_name,
              last_name: appreciation.appreciate_by.user.last_name,
              img_name: activeProfilePicture
                ? activeProfilePicture.img_name
                : null,
              img_url: activeProfilePicture
                ? activeProfilePicture.img_url
                : null,
            },
          };
        },
      );

      return {
        ...adminProfile,
        receivedAppreciations: transformedData ? transformedData : null,
        satisfaction_score: scorePercentages ? scorePercentages : null,
      };
    } else {
      return {
        ...adminProfile,
        receivedAppreciations: null,
        satisfaction_score: scorePercentages ? scorePercentages : null,
      };
    }
  }

  async getInfluencerAllWithFilter(
    limit: number,
    skip: number,
    filterConfig: {
      key?: string;
      orderBy?: 'ASC' | 'DESC';
      city?: number;
      gender?: string;
      am_id?: number;
      state?: string;
      niche?: number;
      influencer_id?: number;
      influencer_name?: string;
    },
  ) {
    let influencer = this.influencerRepository
      .createQueryBuilder('influencer')
      .leftJoinAndSelect('influencer.niche', 'niche')
      .leftJoinAndSelect('influencer.city', 'city')
      .leftJoinAndSelect('influencer.user', 'user')
      .leftJoinAndSelect('user.profile_picture', 'profile_picture')
      .leftJoinAndSelect('influencer.AM1', 'AM1')
      .leftJoinAndSelect('AM1.user', 'admin_user')
      .leftJoinAndSelect('admin_user.profile_picture', 'adminProfile')
      .orderBy(
        filterConfig.key === 'id'
          ? `influencer.${filterConfig.key}`
          : filterConfig.key === 'created_at'
          ? `user.created_at`
          : filterConfig.key === 'name'
          ? `user.first_name`
          : filterConfig.key === 'city'
          ? `city.location_title`
          : filterConfig.key === 'state'
          ? `city.location_description`
          : `user.${filterConfig.key}`,
        filterConfig.orderBy,
      )
      .skip(skip)
      .take(limit)
      .select([
        'influencer.id',
        'influencer.interest',
        'niche.id',
        'niche.niche_name',
        'city.id',
        'city.location_title',
        'city.location_description',
        'city.country',
        'user.id',
        'user.first_name',
        'user.last_name',
        'user.gender',
        'user.dob',
        'user.created_at',
        'profile_picture',
        'AM1.id',
        'AM1.admin_role',
        'admin_user.id',
        'admin_user.first_name',
        'admin_user.last_name',
        'adminProfile',
      ]);

    if (filterConfig.state) {
      influencer = influencer.andWhere(
        'city.location_description = :location_description',
        { location_description: filterConfig.state },
      );
    }
    if (filterConfig.influencer_name) {
      influencer = influencer.andWhere(
        'user.first_name LIKE :influencer_name',
        {
          influencer_name: `%${filterConfig.influencer_name}%`,
        },
      );
    }
    if (filterConfig.city && filterConfig.city !== 0) {
      influencer = influencer.andWhere('city.id = :id', {
        id: filterConfig.city,
      });
    }
    if (filterConfig.gender) {
      influencer = influencer.andWhere('user.gender = :gender', {
        gender: filterConfig.gender,
      });
    }
    if (filterConfig.am_id) {
      influencer = influencer.andWhere('AM1.id = :am_id', {
        am_id: filterConfig.am_id,
      });
    }
    if (filterConfig.influencer_id) {
      influencer = influencer.andWhere('influencer.id = :influencer_id', {
        influencer_id: filterConfig.influencer_id,
      });
    }
    if (filterConfig.niche && filterConfig.niche !== 0) {
      influencer = influencer.andWhere('niche.niche_name = :niche_name', {
        niche_name: filterConfig.niche,
      });
    }
    const influencerDetails = await influencer.getMany();
    const totalCount = await influencer.getCount();
    return {
      influencerDetails,
      totalCount,
    };
  }

  async getCampaignAllWithFilter(
    limit: number,
    skip: number,
    filterConfig: {
      key?: string;
      orderBy?: 'ASC' | 'DESC';
      campaign_id?: number;
      am3_id?: number;
      niche_id?: number;
      status?: string;
      tentative_budget?: string;
      influencer_expected?: string;
      campaign_name?: string;
    },
  ) {
    let campaign = this.CampaignRepository.createQueryBuilder('campaign')
      .leftJoinAndSelect('campaign.marketer', 'marketer')
      .leftJoinAndSelect('marketer.brand_details', 'brand_details')
      .leftJoinAndSelect('campaign.campaign_product', 'product')
      .leftJoinAndSelect('product.product_images', 'product_images')
      .leftJoinAndSelect('campaign.tentative_budget', 'tentative_budget')
      .leftJoinAndSelect('campaign.niches_category', 'niches_category')
      .leftJoinAndSelect(
        'campaign.number_of_influencer',
        'number_of_influencer',
      )
      .leftJoinAndSelect('campaign.collaboration', 'collaboration')
      .leftJoinAndSelect('campaign.AM3', 'AM3')
      .leftJoinAndSelect('AM3.user', 'admin_user')
      .leftJoinAndSelect('admin_user.profile_picture', 'profile_picture')
      .orderBy(
        filterConfig.key === 'id'
          ? `campaign.${filterConfig.key}`
          : filterConfig.key === 'created_at'
          ? `campaign.${filterConfig.key}`
          : filterConfig.key === 'campaign_name'
          ? `campaign.${filterConfig.key}`
          : 'campaign.id',
        filterConfig.orderBy,
      )
      .skip(skip)
      .take(limit)
      .select([
        'campaign.id',
        'campaign.campaign_name',
        'campaign.status',
        'tentative_budget.id',
        'tentative_budget.budget_description',
        'number_of_influencer.id',
        'number_of_influencer.influencer_count_title',
        'brand_details.id',
        'collaboration',
        'marketer.id',
        'product',
        'brand_details.brand_name',
        'brand_details.designation',
        'brand_details.industry',
        'niches_category.id',
        'niches_category.niche_name',
        'AM3.id',
        'admin_user.id',
        'admin_user.first_name',
        'admin_user.last_name',
        'profile_picture.id',
        'product_images.id',
        'product_images.img_url',
        'product_images.img_name',
      ]);
    if (filterConfig.status) {
      campaign = campaign.andWhere('campaign.status = :status', {
        status: filterConfig.status,
      });
    }
    if (filterConfig.campaign_name) {
      campaign = campaign.andWhere(
        'campaign.campaign_name LIKE :campaign_name',
        {
          campaign_name: `%${filterConfig.campaign_name}%`,
        },
      );
    }
    // if (filterConfig.company) {
    //   campaign = campaign.andWhere(
    //     'brand_details.brand_name LIKE :brand_name',
    //     {
    //       brand_name: `%${filterConfig.company}%`,
    //     },
    //   );
    // }

    if (filterConfig.niche_id) {
      campaign = campaign.andWhere('niches_category.niche_name LIKE :niche', {
        niche: `%${filterConfig.niche_id}%`,
      });
    }

    const campaignDetails = await campaign.getMany();
    const campaignCount = await campaign.getCount();
    return { campaignDetails, campaignCount };
  }

  async findAmWithProfilePicture(user_id: number) {
    return await this.userRepository
      .createQueryBuilder('user')
      .andWhere('user.id = :id', { id: user_id })
      .leftJoinAndSelect('user.profile_picture', 'profile_picture')
      .select([
        'user.id',
        'user.first_name',
        'user.last_name',
        'profile_picture.id',
        'profile_picture.img_name',
        'profile_picture.img_url',
        'profile_picture.is_active',
      ])
      .getOne();
  }

  async getInfluencerTableHelper() {
    return await this.adminDataRepository
      .createQueryBuilder('admin')
      .where('admin.admin_role = :role', { role: AdminRoles.AM1 })
      .leftJoinAndSelect('admin.user', 'user')
      .leftJoinAndSelect('user.profile_picture', 'profile_picture')
      .select([
        'admin.id',
        'user.id',
        'user.first_name',
        'user.last_name',
        'profile_picture.id',
        'profile_picture.img_url',
        'profile_picture.img_name',
        'profile_picture.is_active',
      ])
      .getMany();
  }

  async getCampaignDetailsWithId(campaignId: number) {
    const campaignData = await this.CampaignRepository.findOne({
      where: {
        id: campaignId,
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
        'influencer_category',
      ],
    });
    const campaign = removeTimestamp(campaignData);
    return campaign;
  }

  async getMarketerTableHelper() {
    const nicheCategoryData = await this.nicheCategoryRepository.find({
      select: ['id', 'niche_name'],
    });
    const am2Data = await this.adminDataRepository.find({
      where: {
        admin_role: AdminRoles.AM2,
      },
      select: ['id', 'user_name', 'admin_role'],
    });
    return {
      nicheCategoryData,
      am2Data,
    };
  }

  async getCampaignTableHelper() {
    const am3Data = await this.adminDataRepository.find({
      where: {
        admin_role: AdminRoles.AM3,
      },
      select: ['id', 'user_name', 'admin_role'],
    });
  }

  async updateAccountManagerForInfluencer(
    influencerAccountManager: InfluencerAccountManagerDto,
  ) {
    try {
      const influencer = await this.influencerRepository.findOne({
        where: { id: influencerAccountManager.influencer_id },
        relations: ['AM1'],
      });
      if (
        influencer &&
        influencer.AM1 &&
        influencer.AM1.id !== influencerAccountManager.account_manager_id
      ) {
        const am1 = await this.adminDataRepository.findOne({
          where: {
            id: influencerAccountManager.account_manager_id,
          },
        });
        await this.influencerRepository.update(
          { id: influencer.id },
          {
            AM1: am1,
          },
        );
        return { message: 'New Account Manager Assigned' };
      } else {
        return {
          message: 'Account Manager Already Assigned',
        };
      }
    } catch (error) {
      throw new HttpException('Bad Request', 400);
    }
  }

  async updateAccountManagerForMarketer(
    marketerAccountManager: MarketerAccountManagerDto,
  ) {
    try {
      const marketer = await this.marketerRepository.findOne({
        where: { id: marketerAccountManager.marketer_id },
        relations: ['AM2'],
      });
      if (
        marketer &&
        marketer.AM2 &&
        marketer.AM2.id !== marketerAccountManager.account_manager_id
      ) {
        const am1 = await this.adminDataRepository.findOne({
          where: { id: marketerAccountManager.account_manager_id },
        });
        await this.marketerRepository.update({ id: marketer.id }, { AM2: am1 });
        return { message: 'New Account Manager Assigned' };
      } else {
        return { message: 'Account Manager Already Assigned' };
      }
    } catch (error) {
      throw new HttpException('Bad Request', 400);
    }
  }

  async getMarketerAllWithFilter(
    filterConfig: {
      key?: string;
      orderBy?: 'ASC' | 'DESC';
    },
    limit: number,
    skip: number,
  ) {
    let marketer = this.marketerRepository
      .createQueryBuilder('marketer')
      .leftJoinAndSelect('marketer.company_logo', 'company_logo')
      .leftJoinAndSelect('marketer.user', 'user')
      .leftJoinAndSelect('user.profile_picture', 'marketerProfile')
      .leftJoinAndSelect('marketer.brand_details', 'brand_details')
      .leftJoinAndSelect('brand_details.niche_category', 'niche_category')
      .leftJoinAndSelect('marketer.campaign', 'campaign')
      .leftJoinAndSelect('marketer.AM2', 'AM2')
      .leftJoinAndSelect('AM2.user', 'admin_user')
      .leftJoinAndSelect('admin_user.profile_picture', 'profile_picture')
      .orderBy(
        filterConfig.key === 'first_name'
          ? `user.${filterConfig.key}`
          : filterConfig.key === 'niche'
          ? `niche_category.niche_name`
          : `marketer.${filterConfig.key}`,
        filterConfig.orderBy,
      )
      .skip(skip)
      .take(limit)
      .select([
        'marketer.id',
        'marketer.work_at',
        'marketer.created_at',
        'marketer.profile_completion',
        'company_logo.id',
        'company_logo.img_name',
        'company_logo.img_url',
        'user.id',
        'user.first_name',
        'user.last_name',
        'marketerProfile.id',
        'marketerProfile.img_name',
        'marketerProfile.img_url',
        'marketerProfile.is_active',
        'brand_details.id',
        'brand_details.brand_name',
        'brand_details.brand_website',
        'brand_details.designation',
        'brand_details.industry',
        'niche_category.id',
        'niche_category.niche_name',
        'campaign.id',
        'campaign.status',
        'AM2.id',
        'AM2.user_name',
        'AM2.admin_role',
        'admin_user.id',
        'admin_user.first_name',
        'admin_user.last_name',
        'profile_picture',
      ]);

    const marketerData = await marketer.getMany();
    const totalCount = await marketer.getCount();

    const newMarketerData = marketerData.map((marketer) => ({
      ...marketer,
      campaign: marketer.campaign.reduce(
        (acc, curr) => {
          if (curr.status === CampaignStatusEnum.Active) {
            acc.active++;
          }
          if (curr.status === CampaignStatusEnum.Completed) {
            acc.completed++;
          }
          return acc;
        },
        { active: 0, completed: 0 },
      ),
    }));
    return { newMarketerData, totalCount };
  }

  async findUserByEmail(email: string) {
    return await this.userRepository.findOne({
      where: {
        email,
      },
    });
  }

  async findAdminUserWithId(user_id: number) {
    return await this.userRepository
      .createQueryBuilder('user')
      .where('user.id =:id', { id: user_id })
      .leftJoinAndSelect('user.admin', 'admin')
      .select(['user.id', 'admin.id', 'admin.admin_role'])
      .getOne();
  }

  async createEmployee(
    createEmployeeDto: CreateEmployeeDto,
    otpCode: { otp: string; otp_timestamp: string },
  ) {
    const { otp, otp_timestamp } = otpCode;
    const user_password = encodedPassword(createEmployeeDto.user_password);
    const { role, ...employeeDto } = createEmployeeDto;
    const newUser = this.userRepository.create({
      ...employeeDto,
      user_password,
      role: Roles.Admin,
      otp,
      otp_timestamp,
    });
    return await this.userRepository.save(newUser);
  }

  async findAM1InfluencerById(am1_id: number, influencer_id: number) {
    return await this.adminDataRepository
      .createQueryBuilder('admin')
      .leftJoinAndSelect('admin.user', 'user')
      .leftJoinAndSelect('admin.influencer', 'influencer')
      .where('user.id = :id', { id: am1_id })
      .andWhere('influencer.id = :influencer_id', { influencer_id })
      .getOne();
  }

  async findAM1InfluencerReview(
    am1_id: number,
    influencer_id: number,
    heading: ReviewHeading,
  ) {
    return await this.reviewRepository.findOne({
      where: {
        reviewed_by: { id: am1_id },
        reviewed_to: { id: influencer_id },
        heading: heading,
      },
    });
  }

  async getAllReviewToInfluencerByAM1(am1_id: number, influencerId: number) {
    return await this.reviewRepository.find({
      select: ['id', 'heading', 'sub_heading', 'review_message', 'rating'],
      where: {
        reviewed_by: { id: am1_id },
        reviewed_to: { id: influencerId },
      },
    });
  }

  async createReview(
    reviewed_by: number,
    reviewed_to: User,
    review: {
      heading: ReviewHeading;
      review_message: string;
      rating: number;
    },
  ) {
    const userReviewedBy = await this.userRepository.findOne({
      where: { id: reviewed_by },
    });
    const createReview = this.reviewRepository.create({
      heading: review.heading,
      review_message: review.review_message,
      rating: review.rating,
      reviewed_to,
      reviewed_by: userReviewedBy,
    });
    return this.reviewRepository.save(createReview);
  }

  async updateReview(
    reviewId: number,
    review: {
      heading: ReviewHeading;
      review_message: string;
      rating: number;
    },
  ) {
    return await this.reviewRepository.update({ id: reviewId }, { ...review });
  }

  async findUserByInfluencerId(id: number) {
    return await this.influencerRepository.findOne({
      where: {
        id,
      },
      relations: ['user'],
    });
  }

  async findAdminAddress(user_id: number) {
    return await this.adminDataRepository
      .createQueryBuilder('admin')
      .leftJoinAndSelect('admin.user', 'user')
      .where('user.id = :user_id', { user_id })
      .leftJoinAndSelect('admin.address', 'address')
      .select(['admin.id', 'user.id', 'address'])
      .getOne();
  }

  async createAddressData(user_id: number, addressData: AddressDto) {
    const admin = await this.findAdminUserWithId(user_id);
    const createAddress = this.addressRepository.create({
      ...addressData,
    });
    const savedAddress = await this.addressRepository.save(createAddress);
    await this.adminDataRepository.update(
      { id: admin.admin.id },
      { address: savedAddress },
    );
  }

  async updateAddressData(id: number, addressDto: AddressDto) {
    return await this.addressRepository.update(id, addressDto);
  }

  async findSatisfactionTodayReview(user_id: number) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    return await this.adminDataRepository
      .createQueryBuilder('admin')
      .leftJoinAndSelect('admin.user', 'user')
      .where('user.id = :user_id', { id: user_id })
      .leftJoinAndSelect('admin.satisfaction', 'satisfaction')
      .andWhere('satisfaction.created_at >= :today', { today })
      .andWhere('satisfaction.created_at < :tomorrow', { tomorrow })
      .getOne();
  }

  async findAdminByUserId(id: number) {
    return await this.adminDataRepository.findOne({
      where: {
        user: {
          id,
        },
      },
    });
  }
  async findAdminAndBankDetailByUserId(id: number) {
    return await this.adminDataRepository
      .createQueryBuilder('admin')
      .leftJoinAndSelect('admin.user', 'user')
      .leftJoinAndSelect('admin.bankDetail', 'bankDetail')
      .where('user.id = :id', { id })
      .getOne();
  }

  async createEmployeeSatisfaction(
    user_id: number,
    satisfaction_score: SatisfactionScore,
  ) {
    const admin = await this.findAdminByUserId(user_id);

    const createSatisfaction = this.employeeSatisfactionRepository.create({
      satisfaction_score,
      admin: admin,
    });
    return await this.employeeSatisfactionRepository.save(createSatisfaction);
  }

  async createAppreciation(
    user_id: number,
    appreciateMessageDto: AppreciateMessageDto,
  ) {
    const appreciate_by = await this.findAdminByUserId(user_id);
    const appreciate_to = await this.findAdminByUserId(
      appreciateMessageDto.appreciated_to,
    );

    if (!appreciate_to) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }
    const createAppreciation = this.appreciationRepository.create({
      appreciate_message: appreciateMessageDto.appreciate_message,
      appreciate_by,
      appreciate_to,
    });

    return await this.appreciationRepository.save(createAppreciation);
  }

  async findTodayBirthDay() {
    const today = new Date();
    const month = today.getMonth() + 1;
    const day = today.getDate();

    return await this.adminDataRepository
      .createQueryBuilder('admin')
      .leftJoinAndSelect('admin.user', 'user')
      .where('EXTRACT(MONTH FROM user.dob) = :month', { month })
      .andWhere('EXTRACT(DAY FROM user.dob) = :day', { day })
      .leftJoinAndSelect('user.profile_picture', 'profile_picture')
      .andWhere('profile_picture.is_active = :isActive', { isActive: true })
      .select([
        'admin.id',
        'user.id',
        'user.first_name',
        'user.last_name',
        'user.dob',
        'profile_picture.id',
        'profile_picture.img_name',
        'profile_picture.img_url',
      ])
      .getMany();
  }

  async findBirthdayOfInfluencer(user_id: number) {
    const admin = await this.findAdminByUserId(user_id);
    const admin_id = admin.id;
    const today = new Date();
    const month = today.getMonth() + 1;
    const day = today.getDate();

    return await this.influencerRepository
      .createQueryBuilder('influencer')
      .leftJoinAndSelect('influencer.user', 'user')
      .leftJoinAndSelect('influencer.AM1', 'AM1')
      .where('AM1.id = :admin_id', { id: admin_id })
      .where('EXTRACT(MONTH FROM user.dob) = :month', { month })
      .andWhere('EXTRACT(DAY FROM user.dob) = :day', { day })
      .leftJoinAndSelect('user.profile_picture', 'profile_picture')
      .andWhere('profile_picture.is_active = :isActive', { isActive: true })
      .select([
        'influencer.id',
        'AM1.id',
        'user.id',
        'user.first_name',
        'user.last_name',
        'user.dob',
        'profile_picture.id',
        'profile_picture.img_name',
        'profile_picture.img_url',
      ])
      .getMany();
  }

  async findBirthdayOfMarketer(user_id: number) {
    const admin = await this.findAdminByUserId(user_id);
    const admin_id = admin.id;
    const today = new Date();
    const month = today.getMonth() + 1;
    const day = today.getDate();

    return await this.marketerRepository
      .createQueryBuilder('marketer')
      .leftJoinAndSelect('marketer.user', 'user')
      .leftJoinAndSelect('marketer.AM2', 'AM2')
      .where('AM2.id = :admin_id', { id: admin_id })
      .where('EXTRACT(MONTH FROM user.dob) = :month', { month })
      .andWhere('EXTRACT(DAY FROM user.dob) = :day', { day })
      .leftJoinAndSelect('user.profile_picture', 'profile_picture')
      .andWhere('profile_picture.is_active = :isActive', { isActive: true })
      .select([
        'marketer.id',
        'AM2.id',
        'user.id',
        'user.first_name',
        'user.last_name',
        'user.dob',
        'profile_picture.id',
        'profile_picture.img_name',
        'profile_picture.img_url',
      ])
      .getMany();
  }

  async findAM1LeaderBoardTableData(
    skip: number,
    limit: number,
    month: number,
    year: number,
  ) {
    return await this.adminDataRepository
      .createQueryBuilder('admin')
      .where('admin.admin_role = :admin_role', { admin_role: AdminRoles.AM1 })
      .leftJoinAndSelect('admin.user', 'user')
      .leftJoinAndSelect('user.profile_picture', 'profile_picture')
      .leftJoinAndSelect('admin.influencer', 'influencer')
      .select([
        'admin.id',
        'user.id',
        'user.first_name',
        'user.last_name',
        'user.gender',
        'profile_picture.id',
        'profile_picture.img_url',
      ])
      .addSelect(
        'COUNT(CASE WHEN DATE_FORMAT(influencer.created_at, "%m") = :month AND DATE_FORMAT(influencer.created_at, "%Y") = :year THEN influencer.id ELSE NULL END)',
        'influencerCount',
      )
      .setParameters({ month, year })
      .groupBy(
        'admin.id, user.id, user.first_name, user.last_name, user.gender, profile_picture.id, profile_picture.img_url',
      )
      .orderBy('influencerCount', 'DESC')
      .getRawMany();
  }

  async createBlog(
    img_id: ImagesPicture,
    title: string,
    newContent: string,
    category: BlogCategory,
    user_id: number,
  ) {
    const admin = await this.findAdminByUserId(user_id);
    const createBlog = this.blogRepository.create({
      title,
      content: newContent,
      picture: img_id,
      postedBy: admin,
      category,
    });
    return this.blogRepository.save(createBlog);
  }

  async findTodayAttendance(user_id: number) {
    const today = new Date();
    const startOfDay = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
    );
    const endOfDay = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() + 1,
    );

    return await this.adminDataRepository
      .createQueryBuilder('admin')
      .leftJoinAndSelect('admin.attendance', 'attendance')
      .leftJoinAndSelect('admin.user', 'user')
      .leftJoinAndSelect(
        'attendance.activity_status',
        'activity_status',
        'activity_status.activity_start = (SELECT MAX(activity_start) FROM activity_status )',
      )
      .where('user.id = :id', { id: user_id })
      .andWhere('attendance._in >= :startOfDay ', {
        startOfDay,
      })
      .select([
        'user.id',
        'admin.id',
        'attendance.id',
        'attendance._in',
        'attendance._out',
        'activity_status.id',
        'activity_status.activity_end',
        'activity_status.activity_type',
        'activity_status.activity_start',
      ])
      .getOne();
  }

  async createAttendanceAndActivity(
    user_id: number,
    activityDto: AttendanceAndActivityDto,
  ) {
    const currentTime = new Date();
    const admin = await this.findAdminByUserId(user_id);

    const createAttendance = this.attendanceRepository.create({
      _in: currentTime,
      employee: admin,
    });

    const saveAttendance = await this.attendanceRepository.save(
      createAttendance,
    );
    await this.createAttendanceActivity(saveAttendance, activityDto);
  }

  async createAttendanceActivity(
    attendance: Attendance,
    activityDto: AttendanceAndActivityDto,
  ) {
    const currentTime = new Date();
    const createActivity = this.activityStatusRepository.create({
      attendance,
      activity_start: currentTime,
      activity_type: activityDto.activity_status,
    });
    return await this.activityStatusRepository.save(createActivity);
  }

  async updateAttendanceActivity(activity: ActivityStatus) {
    const currentTime = new Date();
    return await this.activityStatusRepository.update(
      { id: activity.id },
      { activity_end: currentTime },
    );
  }

  async updateAttendance(attendance: Attendance) {
    const currentTime = new Date();
    return await this.attendanceRepository.update(
      { id: attendance.id },
      { _out: currentTime },
    );
  }

  async updateAdminProfilePersonalDetail(
    updateAdminProfileDto: UpdateAdminProfileDto,
    user_id: number,
    bankDetail_id: number,
  ) {
    await this.bankDetailsRepository.update(
      { id: bankDetail_id },
      {
        account_number: updateAdminProfileDto.account_number,
        pan_number: updateAdminProfileDto.pan_number,
        ifsc: updateAdminProfileDto.ifsc,
      },
    );
    const data = await this.userRepository.update(
      { id: user_id },
      {
        first_name: updateAdminProfileDto.first_name,
        last_name: updateAdminProfileDto.last_name,
        dob: updateAdminProfileDto.dob,
        gender: updateAdminProfileDto.gender,
      },
    );
    return true;
  }

  async createAndUpdateProfilePersonalDetail(
    updateAdminProfileDto: UpdateAdminProfileDto,
    user_id: number,
    admin_id: number,
  ) {
    try {
      const createAdminBankDetail = this.bankDetailsRepository.create({
        account_number: updateAdminProfileDto.account_number,
        pan_number: updateAdminProfileDto.pan_number,
        ifsc: updateAdminProfileDto.ifsc,
        admin: {
          id: admin_id,
        },
      });

      const savedAdminBankDetail = await this.bankDetailsRepository.save(
        createAdminBankDetail,
      );
      await this.adminDataRepository.update(
        { id: admin_id },
        { bankDetail: savedAdminBankDetail },
      );
      await this.userRepository.update(
        { id: user_id },
        {
          first_name: updateAdminProfileDto.first_name,
          last_name: updateAdminProfileDto.last_name,
          dob: updateAdminProfileDto.dob,
          gender: updateAdminProfileDto.gender,
        },
      );
      return true;
    } catch (error) {
      return false;
    }
  }

  //am2

  // async adminGetAccountManager(user_id) {}

  async getAllMarketerBelongToManager(
    limit: number,
    skip: number,
    user_id: number,
    filterConfig: {
      key: string;
      orderBy: 'ASC' | 'DESC';
      marketer_id?: number;
      name?: string;
      niche?: number;
    },
  ) {
    let marketers = this.marketerRepository
      .createQueryBuilder('marketer')
      .skip(skip)
      .take(limit)
      .leftJoinAndSelect('marketer.user', 'marketerUser')
      .leftJoinAndSelect('marketerUser.profile_picture', 'marketerProfile')
      .leftJoinAndSelect('marketer.company_logo', 'company_logo')
      .leftJoinAndSelect('marketer.brand_details', 'brand_details')
      .leftJoinAndSelect('brand_details.niche_category', 'niche_category')
      .leftJoinAndSelect('marketer.AM2', 'AM2')
      .leftJoinAndSelect('AM2.user', 'user')
      .where('user.id = :user_id', { user_id })
      .leftJoinAndSelect('user.profile_picture', 'profile_picture')
      .select([
        'marketer.id',
        'marketer.profile_completion',
        'marketerUser.id',
        'marketerUser.first_name',
        'marketerUser.last_name',
        'marketerProfile.id',
        'marketerProfile.img_name',
        'marketerProfile.img_url',
        'marketerProfile.is_active',
        'company_logo.id',
        'company_logo.img_name',
        'company_logo.img_url',
        'brand_details.id',
        'brand_details.brand_name',
        'brand_details.designation',
        'brand_details.industry',
        'niche_category.id',
        'niche_category.niche_name',
      ])
      .orderBy(
        filterConfig.key === 'first_name'
          ? `marketerUser.${filterConfig.key}`
          : filterConfig.key === 'profile_completed'
          ? `marketer.${filterConfig.key}`
          : `marketer.id`,
        filterConfig.orderBy,
      );

    if (filterConfig.marketer_id) {
      marketers = marketers.andWhere('marketer.id = :marketer_id', {
        marketer_id: filterConfig.marketer_id,
      });
    }
    if (filterConfig.niche) {
      marketers = marketers.andWhere('niche.id = :niche', {
        niche: filterConfig.niche,
      });
    }

    if (filterConfig.name) {
      marketers = marketers.andWhere('marketerUser.first_name = :name', {
        name: filterConfig.name,
      });
    }
    const marketersDetails = await marketers.getMany();
    const totalCount = await marketers.getCount();
    return { marketersDetails, totalCount };
  }

  async getAllInfluencerBelongToManager(
    limit: number,
    skip: number,
    user_id: number,
    filterConfig: {
      key?: string;
      orderBy?: 'ASC' | 'DESC';
      influencer_id?: number;
      name?: string;
      city?: number;
      state?: string;
      username?: string;
      gender?: string;
    },
  ) {
    let influencerQuery = this.influencerRepository
      .createQueryBuilder('influencer')
      .leftJoinAndSelect('influencer.user', 'influencerUser')
      .leftJoinAndSelect('influencer.niche', 'niche')
      .leftJoinAndSelect('influencer.city', 'city')
      .leftJoinAndSelect('influencer.language', 'language')
      .leftJoinAndSelect('influencer.instagram', 'instagram')
      .leftJoinAndSelect('influencerUser.profile_picture', 'profile_picture')
      .leftJoinAndSelect('influencer.AM1', 'AM1')
      .leftJoinAndSelect('AM1.user', 'user')
      .where('user.id = :user_id', { user_id })
      .orderBy(
        filterConfig.key === 'id'
          ? 'influencer.id'
          : filterConfig.key === 'created_at'
          ? `influencer.created_at`
          : filterConfig.key === 'name'
          ? `influencerUser.first_name`
          : filterConfig.key === 'followers'
          ? `instagram.followers`
          : 'influencer.id',
        filterConfig.orderBy,
      )
      .skip(skip)
      .take(limit)
      .select([
        'influencer.id',
        'influencer.created_at',
        'influencer.profile_completion',
        'influencerUser.id',
        'influencerUser.first_name',
        'influencerUser.last_name',
        'influencerUser.gender',
        'influencerUser.dob',
        'profile_picture.id',
        'profile_picture.img_name',
        'profile_picture.img_url',
        'profile_picture.is_active',
        'niche.id',
        'niche.niche_name',
        'city.id',
        'city.location_title',
        'city.location_description',
        'language.id',
        'language.language_name',
        'instagram.id',
        'instagram.followers',
        'instagram.username',
        'AM1.id',
        'user.id',
      ]);

    if (filterConfig.name) {
      influencerQuery = influencerQuery.andWhere(
        'LOWER(influencerUser.first_name) LIKE LOWER(:name)',
        {
          name: `%${filterConfig.name.toLowerCase()}%`,
        },
      );
    }

    if (filterConfig.state) {
      influencerQuery = influencerQuery.andWhere(
        'LOWER(city.location_description) LIKE LOWER(:state)',
        {
          state: `%${filterConfig.state.toLowerCase()}%`,
        },
      );
    }

    if (filterConfig.influencer_id) {
      influencerQuery = influencerQuery.andWhere(
        'influencer.id =:influencer_id',
        {
          influencer_id: filterConfig.influencer_id,
        },
      );
    }

    if (filterConfig.city) {
      influencerQuery = influencerQuery.andWhere('city.id =:city', {
        city: filterConfig.city,
      });
    }

    if (filterConfig.username) {
      influencerQuery = influencerQuery.andWhere(
        'instagram.username =:userName',
        { userName: filterConfig.username },
      );
    }

    if (filterConfig.gender) {
      influencerQuery = influencerQuery.andWhere(
        'influencerUser.gender =:gender',
        { gender: filterConfig.gender },
      );
    }
    const influencerData = await influencerQuery.getMany();
    const influencerCount = await influencerQuery.getCount();
    return { influencerData, influencerCount };
  }

  async findAM2MarketerById(am2_id: number, marketer_id: number) {
    return await this.adminDataRepository
      .createQueryBuilder('admin')
      .leftJoinAndSelect('admin.user', 'user')
      .leftJoinAndSelect('admin.marketer', 'marketer')
      .where('user.id = :id', { id: am2_id })
      .andWhere('marketer.id = :marketer_id', { marketer_id })
      .getOne();
  }

  async findUserByMarketerId(id: number) {
    return await this.marketerRepository.findOne({
      where: {
        id,
      },
      relations: ['user'],
    });
  }
  async findAM2MarketerReview(
    am2_id: number,
    marketer_id: number,
    heading: ReviewHeading,
  ) {
    return await this.reviewRepository.findOne({
      where: {
        reviewed_by: { id: am2_id },
        reviewed_to: { id: marketer_id },
        heading: heading,
      },
    });
  }

  async getAllReviewToMarketerByAM2(am2_id: number, marketer_id: number) {
    return await this.reviewRepository.find({
      where: {
        reviewed_by: { id: am2_id },
        reviewed_to: { id: marketer_id },
      },
    });
  }

  async findMarketerAssignTag(marketer_id: number) {
    return await this.marketerTagsRepository.findOne({
      where: {
        marketer: { id: marketer_id },
      },
    });
  }

  async findMarketerTagByMarketerId(id: number) {
    return await this.marketerTagsRepository.findOne({
      where: {
        marketer: {
          id,
        },
      },
    });
  }

  async findMarketerById(id: number) {
    return await this.marketerRepository.findOne({ where: { id } });
  }

  async findAdminById(id: number) {
    return await this.adminDataRepository.findOne({ where: { id } });
  }

  async createAssignTagForMarketer(
    tag: marketerTagsEnum,
    admin_id: number,
    assign_to: number,
  ) {
    const marketer = await this.findMarketerById(assign_to);
    const admin = await this.findAdminById(admin_id);
    const createTag = this.marketerTagsRepository.create({
      marketer,
      assign_by: admin,
      company_size: tag,
    });
    return await this.marketerTagsRepository.save(createTag);
  }

  async updateAssignTagForMarketer(
    tag: marketerTagsEnum,
    marketerTag_id: number,
    admin: Admin,
  ) {
    return await this.marketerTagsRepository.update(
      { id: marketerTag_id },
      {
        company_size: tag,
        assign_by: admin,
      },
    );
  }

  async getAllFromRelationalData() {
    const NichesCategories = await this.nicheCategoryRepository.find({
      where: { is_active: true },
      select: ['id', 'niche_name'],
    });
    const geoLocationPlaces = await this.geographicLocationRepository.find({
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

  async findAllAccountManager() {
    const Account_ManagerQuery = this.adminDataRepository
      .createQueryBuilder('admin')
      .leftJoinAndSelect('admin.user', 'user')
      .leftJoinAndSelect('user.profile_picture', 'profile_picture')
      .select([
        'admin.id',
        'admin.admin_role',
        'user.id',
        'user.first_name',
        'user.last_name',
        'profile_picture.id',
        'profile_picture.img_name',
        'profile_picture.img_url',
        'profile_picture.is_active',
      ]);

    const am1 = await Account_ManagerQuery.where('admin.admin_role = :role', {
      role: AdminRoles.AM1,
    }).getMany();
    const am2 = await Account_ManagerQuery.where('admin.admin_role = :role', {
      role: AdminRoles.AM2,
    }).getMany();
    const am3 = await Account_ManagerQuery.where('admin.admin_role = :role', {
      role: AdminRoles.AM3,
    }).getMany();
    return { am1, am2, am3 };
  }

  async findAssignedAmForCampaign(
    campaignAccountManagerDto: campaignAccountManagerDto,
  ) {
    return await this.CampaignRepository.findOne({
      where: {
        AM3: { id: campaignAccountManagerDto.AM3_id },
        id: campaignAccountManagerDto.campaign_id,
      },
    });
  }

  async assignCampaignAccountManager(
    campaignAccountManagerDto: campaignAccountManagerDto,
  ) {
    const AM3_Admin = await this.adminDataRepository.findOne({
      where: {
        id: campaignAccountManagerDto.AM3_id,
        admin_role: AdminRoles.AM3,
      },
    });
    if (AM3_Admin) {
      await this.CampaignRepository.update(
        {
          id: campaignAccountManagerDto.campaign_id,
        },
        { AM3: AM3_Admin },
      );
      return true;
    }
    return false;
  }

  async createFeatureNews(
    createFeatureNewsDto: CreateFeatureNewsDto,
    adminId: number,
  ) {
    const { locationIds, nicheIds, pictureId, ...restFeatureNews } =
      createFeatureNewsDto;
    const niches = await this.nicheCategoryRepository.findBy({
      id: In(nicheIds),
    });

    console.log('niches', niches);

    const cities = await this.geographicLocationRepository.findBy({
      id: In(locationIds),
    });

    const picture = await this.imagePictureRepository.findOne({
      where: { id: pictureId },
    });

    const createdFeatureNews = this.featureNewsRepository.create({
      ...restFeatureNews,
      niches,
      cities,
      picture,
      postedBy: { id: adminId },
    });
    const savedFeatureNews = await this.featureNewsRepository.save(
      createdFeatureNews,
    );
    return savedFeatureNews;
  }

  async getCampaignAllWithFilterForAM(
    limit: number,
    skip: number,
    filterConfig: {
      key?: string;
      orderBy?: 'ASC' | 'DESC';
      campaign_id?: number;
      niche_id?: number;
      status?: string;
      tentative_budget?: number;
      influencer_expected?: string;
      campaign_name?: string;
      company_name?: string;
    },
    amUser_id: number,
  ) {
    let campaign = this.CampaignRepository.createQueryBuilder('campaign')
      .leftJoinAndSelect('campaign.marketer', 'marketer')
      .leftJoinAndSelect('marketer.brand_details', 'brand_details')
      .leftJoinAndSelect('campaign.campaign_product', 'product')
      .leftJoinAndSelect('product.product_images', 'product_images')
      .leftJoinAndSelect('campaign.tentative_budget', 'tentative_budget')
      .leftJoinAndSelect('campaign.niches_category', 'niches_category')
      .leftJoinAndSelect(
        'campaign.number_of_influencer',
        'number_of_influencer',
      )
      .leftJoinAndSelect('campaign.collaboration', 'collaboration')
      .leftJoinAndSelect('campaign.AM3', 'AM3')
      .leftJoinAndSelect('AM3.user', 'admin_user')
      .where('admin_user.id = :amUser_id', { amUser_id })
      .andWhere('campaign.status NOT IN (:...excludedRoles)', {
        excludedRoles: ['draft'],
      })
      .leftJoinAndSelect('admin_user.profile_picture', 'profile_picture')
      .orderBy(
        filterConfig.key === 'id'
          ? `campaign.${filterConfig.key}`
          : filterConfig.key === 'created_at'
          ? `campaign.${filterConfig.key}`
          : filterConfig.key === 'campaign_name'
          ? `campaign.${filterConfig.key}`
          : 'campaign.id',
        filterConfig.orderBy,
      )
      // .orderBy(
      //   ['id', 'created_at', 'campaign_name'].includes(filterConfig.key)
      //     ? `campaign.${filterConfig.key}`
      //     : 'campaign.id',
      //   filterConfig.orderBy || 'ASC',
      // )
      .skip(skip)
      .take(limit)
      .select([
        'campaign.id',
        'campaign.campaign_name',
        'campaign.status',
        'tentative_budget.id',
        'tentative_budget.budget_description',
        'number_of_influencer.id',
        'number_of_influencer.influencer_count_title',
        'brand_details.id',
        'collaboration',
        'marketer.id',
        'product.id',
        'brand_details.brand_name',
        'brand_details.designation',
        'brand_details.industry',
        'niches_category.id',
        'niches_category.niche_name',
        'admin_user.id',
        'admin_user.first_name',
        'admin_user.last_name',
        'profile_picture.id',
        'product_images.id',
        'product_images.img_url',
        'product_images.img_name',
      ]);
    if (filterConfig.status) {
      campaign = campaign.andWhere('campaign.status = :status', {
        status: filterConfig.status,
      });
    }
    if (filterConfig.campaign_name) {
      campaign = campaign.andWhere(
        'campaign.campaign_name LIKE :campaign_name',
        {
          campaign_name: `%${filterConfig.campaign_name}%`,
        },
      );
    }
    if (filterConfig.campaign_id) {
      campaign = campaign.andWhere('campaign.id =:campaignId', {
        campaignId: filterConfig.campaign_id,
      });
    }

    if (filterConfig.tentative_budget) {
      campaign = campaign.andWhere('tentative_budget.id =:tentative_budget', {
        tentative_budget: filterConfig.tentative_budget,
      });
    }
    if (filterConfig.influencer_expected) {
      campaign = campaign.andWhere(
        'number_of_influencer.id =:influencer_expected',
        {
          influencer_expected: filterConfig.influencer_expected,
        },
      );
    }
    if (filterConfig.company_name) {
      campaign = campaign.andWhere(
        'brand_details.brand_name LIKE :company_name',
        {
          company_name: `%${filterConfig.company_name}%`,
        },
      );
    }

    if (filterConfig.niche_id) {
      campaign = campaign.andWhere('niches_category.id =:niche', {
        niche: filterConfig.niche_id,
      });
    }
    const campaignDetails = await campaign.getMany();
    const campaignCount = await campaign.getCount();

    const transformedData = campaignDetails.map((detail) => {
      const collaborationCounts = detail.collaboration.reduce((acc, collab) => {
        acc[collab.status] = (acc[collab.status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      return {
        ...detail,
        collaboration: collaborationCounts,
      };
    });
    return { campaignDetails: transformedData, campaignCount };
  }

  async findCompanySizeByCompanyId(companyId: number) {
    return await this.companySizeRepository
      .createQueryBuilder('company_size')
      .leftJoinAndSelect('company_size.brand', 'brand')
      .where('brand.id = :companyId', { companyId })
      .getOne();
  }

  async createCompanySize(companySizeDto: CompanySizeDto, am2: Admin) {
    const brand = await this.brandDetailsRepository.findOne({
      where: { id: companySizeDto.companyId },
    });

    const createNewCompanySize = this.companySizeRepository.create({
      company_size: companySizeDto.size,
      brand: brand,
      sizeAssignBy: am2,
    });
    return await this.companySizeRepository.save(createNewCompanySize);
  }

  async updateCompanySize(
    companySizeId: number,
    size: CompanySizeEnum,
    am2: Admin,
  ) {
    return await this.companySizeRepository.update(
      { id: companySizeId },
      { company_size: size, sizeAssignBy: am2 },
    );
  }

  async getCompanySizeByCompanyId(companyId: number) {
    return await this.companySizeRepository
      .createQueryBuilder('companySize')
      .leftJoinAndSelect('companySize.brand', 'brand')
      .where('brand.id =:companyId', { companyId })
      .leftJoinAndSelect('companySize.sizeAssignBy', 'sizeAssignBy')
      .leftJoinAndSelect('sizeAssignBy.user', 'user')
      .getOne();
  }

  async updateCampaignSize(campaignSizeDto: CampaignSizeDto) {
    await this.CampaignRepository.update(
      { id: campaignSizeDto.campaignId },
      { campaign_size: campaignSizeDto.size },
    );
  }

  async findCollaborationCampaignInstagramDeliverables(
    campaignCollabDto: CampaignCollabContractDto,
  ) {
    try {
      const data = await this.campaignCollaborationStatusRepository
        .createQueryBuilder('collab')
        .where('collab.id =:collabId', { collabId: campaignCollabDto.collabId })
        .leftJoinAndSelect('collab.campaign', 'collabCampaign')
        .leftJoinAndSelect('collabCampaign.ig_deliverables', 'IgDeliverables')
        .select([
          'collab.id',
          'collab.status',
          'collabCampaign.id',
          'collabCampaign.campaign_name',
          'IgDeliverables.id',
          'IgDeliverables.media_type',
          'IgDeliverables.deliverable_name',
          'IgDeliverables.deliverable_descriptions',
        ])
        .getOne();
      return data;
    } catch (error) {
      console.log(error);
      return false;
    }
  }

  async findAdminIsAssignToCampaign(adminUserId: number, collabId: number) {
    const campaignAdmin = await this.campaignCollaborationStatusRepository
      .createQueryBuilder('collab')
      .where('collab.id =:collabId', { collabId })
      .leftJoinAndSelect('collab.campaign', 'campaign')
      .leftJoinAndSelect('campaign.AM3', 'am3')
      .leftJoinAndSelect('am3.user', 'adminUser')
      .andWhere('adminUser.id =:adminUserId', { adminUserId })
      .getOne();
    return campaignAdmin;
  }

  async updateCollabStatusHiredById(collabId: number) {
    return await this.campaignCollaborationStatusRepository.update(
      { id: collabId },
      { status: marketerCampaignStatus.HIRED },
    );
  }

  async getAllCollabDeliverablePricing(collabId: number) {
    const collabPricing = await this.campaignCollaborationStatusRepository
      .createQueryBuilder('collab')
      .leftJoinAndSelect('collab.collab_pricing', 'collabPricing')
      .where('collab.id =:collabId', { collabId })
      .select(['collab.id', 'collabPricing'])
      .getOne();
    return collabPricing;
  }

  // async findCampaignCollaborationPricingByCollabAndDeliverableId(
  //   deliverableId: number,
  //   collabId: number,
  // ) {
  //   return await this.campaignCollaborationPricingRepository
  //     .createQueryBuilder('collabPricing')
  //     .leftJoinAndSelect('collabPricing.deliverable', 'igDeliverable')
  //     .leftJoinAndSelect('collabPricing.collab', 'collaborationStatus')
  //     .where('igDeliverable.id =:deliverableId', { deliverableId })
  //     .andWhere('collaborationStatus.id =:collabId', { collabId })
  //     .getOne();
  // }

  // // deliverable SaHI  KERNA h
  // async createPricingContract(
  //   amount: number,
  //   deliverableId: number,
  //   collabId: number,
  // ) {
  //   console.log('hello');
  //   const createCollaborationPricing =
  //     this.campaignCollaborationPricingRepository.create({
  //       collab: { id: collabId },
  //       deliverable: { id: deliverableId },
  //       amount: amount,
  //     });

  //   return await this.campaignCollaborationPricingRepository.save(
  //     createCollaborationPricing,
  //   );
  // }

  async updateInfluencerPricing(
    campaignInfluencerPricing: CampaignInfluencerPricing,
    pricingId: number,
  ) {
    console.log('update influencer Pricxing');
    const data = await this.campaignCollaborationPricingRepository
      .createQueryBuilder()
      .update()
      .set(campaignInfluencerPricing)
      .where('id = :id', { id: pricingId })
      .execute();

    if (data.affected > 0) return true;
    else return false;
  }

  async findAllCampaignCollaboration(
    campaignId: number,
    limit: number,
    skip: number,
    filterConfig: {
      key: string;
      orderBy: 'ASC' | 'DESC';
      first_name: string;
      status: string;
      collab_id: number;
    },
  ) {
    try {
      let collaborations = this.campaignCollaborationStatusRepository
        .createQueryBuilder('collab')
        .leftJoinAndSelect('collab.campaign', 'collabCampaign')
        .where('collabCampaign.id =:campaignId', { campaignId })
        .leftJoinAndSelect(
          'collabCampaign.instagram_deliverables',
          'instagramDeliverables',
        )
        .leftJoinAndSelect('collab.influencer', 'influencer')
        .leftJoinAndSelect('influencer.user', 'user')
        .leftJoinAndSelect('user.profile_picture', 'profile')
        .leftJoinAndSelect('collab.collab_pricing', 'collabPricing')
        .leftJoinAndSelect('collab.agreement', 'agreement')
        .orderBy(
          filterConfig.key === 'name' ? 'user.first_name' : 'collabCampaign.id',
          filterConfig.orderBy,
        )
        .skip(skip)
        .take(limit)
        .select([
          'collab.id',
          'collab.status',
          'collabCampaign.id',
          'collabCampaign.campaign_name',
          'influencer.id',
          'influencer.qikgro_score',
          'user.first_name',
          'user.last_name',
          'profile.img_name',
          'profile.img_url',
          'profile.is_active',
          'collabPricing',
          'instagramDeliverables.reels',
          'instagramDeliverables.story_with_link',
          'instagramDeliverables.video_post',
          'instagramDeliverables.static_post',
          'agreement.id',
        ]);
      if (filterConfig.status) {
        collaborations = collaborations.andWhere('collab.status =:status', {
          status: filterConfig.status,
        });
      }
      if (filterConfig.first_name) {
        collaborations = collaborations.andWhere(
          'collab.first_name LIKE :firstName',
          { firstName: `%${filterConfig.first_name}%` },
        );
      }
      if (filterConfig.collab_id) {
        collaborations = collaborations.andWhere('collab.id =:collabId', {
          collabId: filterConfig.collab_id,
        });
      }
      const collabDetails = await collaborations.getMany();
      const collabCount = await collaborations.getCount();
      return { collabDetails, collabCount };
    } catch (error) {
      console.log('error:', error);
    }
  }

  async findCampaignInfluencerInstallment(
    campaignId: number,
    influencerId: number,
  ) {
    return await this.campaignPaymentInfluencerInstallmentRepository
      .createQueryBuilder('influencerInstallment')
      .leftJoinAndSelect('influencerInstallment.campaign', 'campaign')
      .leftJoinAndSelect('influencerInstallment.influencer', 'influencer')
      .where('campaign.id =:campaignId', { campaignId })
      .andWhere('influencer.id =:influencerId', { influencerId })
      .getOne();
  }

  async findInfluencerInstallmentPaymentById(id: number) {
    return await this.campaignPaymentInfluencerInstallmentRepository
      .createQueryBuilder('influencerInstallment')
      .where('influencerInstallment.id =:id', { id })
      .getOne();
  }

  async getCollabStatusByInfluencerId(
    influencerId: number,
    campaignId: number,
  ) {
    return await this.campaignCollaborationStatusRepository.findOne({
      where: { influencer: { id: influencerId }, campaign: { id: campaignId } },
      relations: ['agreement', 'collab_pricing'],
    });
  }

  async getCollabStatus(collabId: number) {
    const COLLABORATION =
      await this.campaignCollaborationStatusRepository.findOne({
        where: { id: collabId },
        relations: ['agreement', 'collab_pricing', 'campaign'],
      });

    if (COLLABORATION) {
      return COLLABORATION;
    } else {
      return null;
    }
  }

  async findIsAgreementCreatedForCollab(collabId: number) {
    return await this.campaignInfluencerAgreementRepository
      .createQueryBuilder('agreement')
      .leftJoinAndSelect('agreement.collaborations', 'collab')
      .where('collab.id =:collabId', { collabId })
      .getOne();
  }

  /// set deliverable  sahi kerna h many to many relation  k satth
  async assignAllDeliverablePricing(campaignId: number, collabId: number) {
    try {
      const deliverables = await this.CampaignRepository.createQueryBuilder(
        'campaign',
      )
        .leftJoinAndSelect('campaign.ig_deliverables', 'igDeliverable')
        .where('campaign.id =:campaignId', { campaignId })
        .getOne();

      console.log('4');

      if (deliverables.ig_deliverables.length > 0) {
        const collaborationPricingPromises = deliverables.ig_deliverables.map(
          async (ig) => {
            const igDeliverables =
              this.campaignCollaborationPricingRepository.create({
                collab: { id: collabId },
                deliverable: { id: ig.id },
              });
            return await this.campaignCollaborationPricingRepository.save(
              igDeliverables,
            );
          },
        );
        console.log('5');
        return await Promise.all(collaborationPricingPromises);
      }
    } catch (error) {
      return null;
    }
  }

  async createAgreementForCollaborators(collaborationId: number) {
    try {
      const createInfluencerAgreement =
        this.campaignInfluencerAgreementRepository.create({
          collaborations: { id: collaborationId },
        });
      console.log('2');
      return await this.campaignInfluencerAgreementRepository.save(
        createInfluencerAgreement,
      );
    } catch (error) {
      console.log('error h bhai ', error);
      return false;
    }
  }

  async getCampaignAgreementForInfluencer(
    campaignId: number,
    collabId: number,
  ) {
    const campaignAgreement = await this.CampaignRepository.createQueryBuilder(
      'campaign',
    )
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
    console.log('end', campaignAgreement);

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

  async updateCampaignAgreement(
    createAgreementDto: CreateAgreementDto,
    admin: Admin,
  ) {
    try {
      const {
        id,
        brandGuideline,
        ownership_duration,
        campaign_description,
        agreement_start,
        agreement_end,
        termination_days,
        collab_pricing,
      } = createAgreementDto;
      const agreement =
        await this.campaignInfluencerAgreementRepository.findOne({
          where: {
            id,
          },
        });
      if (agreement) {
        const saveCampaignAgreement =
          await this.campaignInfluencerAgreementRepository.update(
            { id },
            {
              brandGuideline,
              ownership_duration,
              campaign_description,
              agreement_start,
              agreement_end,
              termination_days,
              createdBy: admin,
            },
          );

        const collaborationDetails = await Promise.all(
          collab_pricing.map(async (pricing) => {
            const result =
              await this.campaignCollaborationPricingRepository.update(
                {
                  id: pricing.id,
                  collab: { id },
                },
                {
                  amount: pricing.price,
                  content_verify_before: pricing.content_verify_before,
                  content_upload_date: pricing.content_upload_date,
                },
              );
            console.log(result);
            if (result.affected < 1) {
              throw new Error(
                `Pricing value for collaboration ID ${pricing.id} not changed, please try again`,
              );
            }
          }),
        );
        return true;
      } else {
        throw new HttpException('agreement not found', HttpStatus.NOT_FOUND);
      }
    } catch (error) {
      throw new HttpException({ message: error.message }, HttpStatus.NOT_FOUND);
    }
  }

  async getAllInfluencerPaymentSchedule(am3Id: number) {
    const paymentDetails = await this.campaignInfluencerAgreementRepository
      .createQueryBuilder('campaignAgreement')
      .leftJoinAndSelect('campaignAgreement.createdBy', 'am3')
      .where('am3.id =:am3Id', { am3Id })
      .leftJoinAndSelect('campaignAgreement.collaborations', 'collaboration')
      .leftJoinAndSelect('collaboration.contentStatus', 'contentStatus')
      .leftJoinAndSelect('contentStatus.content', 'contentImages')
      .leftJoinAndSelect('collaboration.influencer', 'influencer')
      .leftJoinAndSelect('collaboration.collab_pricing', 'collabPricing')
      .leftJoinAndSelect('collabPricing.deliverable', 'deliverables')
      .leftJoinAndSelect('deliverables.content_reviews', 'contentReviews')
      .leftJoinAndSelect('influencer.instagram', 'instagram')
      .leftJoinAndSelect('collaboration.campaign', 'campaign')
      .leftJoinAndSelect('collaboration.ig_deliverables', 'igDeliverables')

      .select([
        'campaignAgreement.id',
        'am3.id',
        'collaboration.status',
        'influencer.id',
        'instagram.profile_picture_url',
        'instagram.instagram_name',
        'instagram.username',
        'campaign.campaign_name',
        'collabPricing.amount',
        'collabPricing.content_verify_before',
        'collabPricing.content_upload_date',
        'deliverables.id',
        'deliverables.deliverable_name',
        'deliverables.deliverable_descriptions',
      ])
      .getOne();

    return paymentDetails;
  }

  async findIsCampaignInstalmentCreated(campaignId: number) {
    const instalment = await this.campaignPaymentMarketerInstalmentRepository
      .createQueryBuilder('marketerInstalment')
      .leftJoinAndSelect('marketerInstalment.campaign', 'campaign')
      .where('campaign.id =:campaignId', { campaignId })
      .getOne();
    console.log('data', instalment);
    if (instalment) {
      return true;
    } else {
      return false;
    }
  }

  async findSumOfCampaignAgreementPricesByCampaignId(campaignId: number) {
    const CampaignInfluencerPayment =
      await this.CampaignRepository.createQueryBuilder('campaign')
        .where('campaign.id = :campaignId', { campaignId })
        .leftJoin('campaign.collaboration', 'collab')
        .leftJoin('collab.collab_pricing', 'collab_pricing')
        .select(['campaign.id', 'SUM(collab_pricing.amount) AS totalAmount'])
        .groupBy('campaign.id')
        .getRawOne();

    return CampaignInfluencerPayment;
  }

  async createNewCampaignInstalmentForMarketer({
    campaign_id,
    totalAmount,
  }: {
    campaign_id: number;
    totalAmount: string;
  }) {
    try {
      const amount = totalAmount ? parseFloat(totalAmount) : 0;
      const tdsRate = 0.025;
      const gstRate = 0.065;
      const sgstRate = 0.065;
      const campaignDates = await this.CampaignRepository.createQueryBuilder(
        'campaign',
      )
        .leftJoinAndSelect('campaign.campaign_event_dates', 'event_dates')
        .leftJoinAndSelect('campaign.marketer', 'marketer')
        .where('campaign.id =:campaign_id', { campaign_id })
        .select(['campaign.id', 'event_dates', 'marketer.id'])
        .getOne();

      if (!campaignDates) {
        throw new Error('Campaign not found');
      }
      const first_instalment_date = getNextDay(
        campaignDates.campaign_event_dates.approve_influencer_last_date,
      );
      const { total_payable_amount, first_instalment, second_instalment } =
        this.getInstalmentValue(amount, tdsRate, gstRate, sgstRate);
      const instalmentValue = {
        total_payable_amount,
        total_amount: amount,
        tds: tdsRate,
        gst: gstRate,
        sgst: sgstRate,
        first_instalment,
        second_instalment,
        first_instalment_date,
        second_instalment_date: new Date(
          campaignDates.campaign_event_dates.post_on_social_media_end_day,
        ),
      };
      const marketerInstalment =
        this.campaignPaymentMarketerInstalmentRepository.create({
          ...instalmentValue,
          campaign: { id: campaign_id },
          marketer: { id: campaignDates.marketer.id },
        });
      await this.campaignPaymentMarketerInstalmentRepository.save(
        marketerInstalment,
      );
      return true;
    } catch (error) {
      console.log('error', error);
      return false;
    }
  }
  getInstalmentValue(amount: number, tds: number, gst: number, sgst: number) {
    const tdsAmount = amount * tds;
    const gstAmount = amount * gst;
    const sgstAmount = amount * sgst;
    const total_payable_amount = amount + tdsAmount + gstAmount + sgstAmount;
    const instalment = total_payable_amount / 2;
    const first_instalment = Math.ceil(instalment);
    const second_instalment = Math.floor(instalment);
    return {
      total_payable_amount,
      first_instalment,
      second_instalment,
    };
  }

  async createInfluencerInstallment(totalAmount: number, collabId: number) {
    const collabDetails = await this.campaignCollaborationStatusRepository
      .createQueryBuilder('collab')
      .leftJoinAndSelect('collab.campaign', 'campaign')
      .leftJoinAndSelect('campaign.campaign_event_dates', 'eventDates')
      .leftJoinAndSelect('collab.influencer', 'influencer')
      .where('collab.id =:collabId', { collabId })
      .getOne();
    const influencerInstallment =
      await this.campaignPaymentInfluencerInstallmentRepository.findOne({
        where: {
          campaign: { id: collabDetails.campaign.id },
          influencer: { id: collabDetails.influencer.id },
        },
      });
    const instalment = totalAmount / 2;
    const first_instalment = Math.ceil(instalment);
    const second_instalment = Math.floor(instalment);
    const first_installment_date = getNextDay(
      collabDetails.campaign.campaign_event_dates.post_on_social_media_end_day,
    );
    const second_installment_date = getFifteenDaysAfterDate(
      collabDetails.campaign.campaign_event_dates.post_on_social_media_end_day,
    );
    if (!influencerInstallment) {
      const createInfluencerInstallment =
        this.campaignPaymentInfluencerInstallmentRepository.create({
          total_amount: totalAmount,
          total_payable_amount: first_instalment + second_instalment,
          first_instalment,
          second_instalment,
          first_installment_date,
          second_installment_date,
          campaign: { id: collabDetails.campaign.id },
          influencer: { id: collabDetails.influencer.id },
        });
      const savedInfluencerInstallment =
        await this.campaignPaymentInfluencerInstallmentRepository.save(
          createInfluencerInstallment,
        );
      return savedInfluencerInstallment;
    } else {
      await this.campaignPaymentInfluencerInstallmentRepository.update(
        { id: influencerInstallment.id },
        {
          total_amount: totalAmount,
          total_payable_amount: first_instalment + second_instalment,
          first_instalment,
          second_instalment,
          first_installment_date,
          second_installment_date,
          campaign: { id: collabDetails.campaign.id },
          influencer: { id: collabDetails.influencer.id },
        },
      );
    }
  }

  async findAllInfluencerByDemography(
    cities: number[],
    niches: number[],
    gender: string,
    role: string,
  ) {
    if (role === 'Influencer') {
      const users = await this.userRepository
        .createQueryBuilder('influencerUser')
        .leftJoinAndSelect('influencerUser.influencer', 'influencer')
        .where('influencerUser.gender =:gender', { gender })
        .andWhere('influencerUser.role =:role', { role: Roles.Influencer })
        .orWhere('influencer.niche IN (:...niches)', { niches })
        .orWhere('influencer.city IN (:...cities)', { cities })
        .getMany();
      return users;
    } else if (role === 'Marketer') {
      const users = await this.userRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.marketer', 'marketer')
        .leftJoinAndSelect('marketer.brand_details', 'brand_details')
        .where('user.gender =:gender', { gender })
        .andWhere('user.role')
        .orWhere('brand_details.niche_category IN (:...niches)', { niches })
        .orWhere('marketer.city IN (:...cities)', { cities })
        .getMany();
      return users;
    } else {
      const users = await this.userRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.influencer', 'influencer')
        .leftJoinAndSelect('user.marketer', 'marketer')
        .leftJoinAndSelect('marketer.brand_details', 'brandDetails')
        .where('influencer.niche IN (:...niches)', { niches })
        .orWhere('influencer.city IN (:...cities)', { cities })
        .orWhere('brandDetails.')
        .getMany();
    }
  }
}
