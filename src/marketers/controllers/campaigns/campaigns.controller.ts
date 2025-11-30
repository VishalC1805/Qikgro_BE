import {
  Body,
  Controller,
  Delete,
  FileTypeValidator,
  Get,
  HttpException,
  HttpStatus,
  Inject,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  ParseIntPipe,
  Post,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  UsePipes,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';

import {
  CreateCampaignDt01,
  CreateNewCampaignDto,
  CreateCampaignDto,
} from 'src/marketers/dtos/createCampaignsDto';
import { CampaignsService } from 'src/marketers/services/campaigns/campaigns.service';
import { MarketersService } from 'src/marketers/services/marketers/marketers.service';
import { UsersService } from 'src/users/service/users/users.service';
import { Response, Request } from 'express';
import { ValidateActionPipe } from 'src/marketers/pipes/campaigns.validate-action.pipe';

import { PlatformEnum } from 'src/typeorm/marketer/campaign.entity';
import { CreateIG_DeliverableDto } from 'src/marketers/dtos/deliverables';
import { InstagramDeliverables } from 'src/typeorm/marketer/instagram-deliverables.entity';
import { YoutubeDeliverables } from 'src/typeorm/marketer/YoutubeDeliverables.entity';
import { Geographic_location } from 'src/typeorm/geographic_location.entity';
import {
  changeStatusOfInfluencerCollaborationDto,
  HireInfluencerCollaborationDto,
  UpdateContentStatusDto,
} from 'src/marketers/dtos/changeStatusOfInfluencerDto';
import { InfluencersService } from 'src/influencers/services/influencers/influencers.service';
import { MarketerGuard } from 'src/utils/guard/marketer.guard';
import { removeTimestampWithoutNull } from 'src/utils/helpers/removeTimeStamp';
import { NotificationService } from 'src/notifications/services/notification/notification.service';
import { NotificationsGateway } from 'src/notifications/notifications.gateway';
import { marketerCampaignStatus } from 'src/typeorm/timeAction.entity';
import { campaignDeliverablesStatusEnum } from 'src/typeorm/campaignDeliverableStatus.entity';
export enum Roles {
  Influencer = 'Influencer',
  Marketer = 'Marketer',
  Admin = 'Admin',
  Account_Manager = 'Account_Manager',
}

@Controller('api/marketer_campaign')
export class CampaignsController {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly notificationsGateway: NotificationsGateway,

    @Inject('CAMPAIGN_SERVICE')
    private readonly campaignService: CampaignsService,

    @Inject('USER_SERVICE')
    private readonly usersService: UsersService,

    @Inject('MARKETER_SERVICE')
    private readonly marketerService: MarketersService,

    @Inject('INFLUENCER_SERVICE')
    private readonly influencerService: InfluencersService,
  ) {}

  @Get('/')
  async getCampaigns() {
    return await this.campaignService.getAllCampaigns();
  }

  @Get('/form-data-request')
  async getCampaignDataRequest(@Res() res: Response) {
    try {
      const nicheData = await this.campaignService.getAllFromRelationalData();
      res.status(200).send({
        formInputData: nicheData,
      });
    } catch (error) {
      res.status(error.status).send({ message: error.message });
    }
  }

  @Get('/locations')
  async getLocationData(@Res() res: Response) {
    try {
      const locationData = await this.campaignService.getLocationDataForForm();
      res.status(200).send({
        locationData,
      });
    } catch (error) {
      res.status(error.status).send({ message: error.message });
    }
  }

  @Get('/my-campaign/:status')
  @UsePipes(new ValidateActionPipe())
  async getCampaignByMarketer(
    @Param('status') status: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    try {
      const user_id = req['id'];
      if (!user_id)
        throw new HttpException(
          'registered user not found ',
          HttpStatus.BAD_REQUEST,
        );

      let page = Number(req.query.page) || 1;
      let limit = Number(req.query.limit) || 12;

      let skip = (page - 1) * limit;
      const marketer = await this.marketerService.findMarketerByUserId(user_id);

      if (marketer && marketer.user && marketer.user.role === Roles.Marketer) {
        const navCampaignStatusCount =
          await this.campaignService.getMarketerCampaignTotalCount(marketer.id);

        let campaigns = [];
        let totalCount = 0;

        if (status === 'all') {
          campaigns = await this.campaignService.getMarketerAllCampaigns(
            marketer.id,
            skip,
            limit,
          );
          totalCount = await this.campaignService.getMarketerCampaignsCount(
            marketer.id,
          );
        } else if (
          status === 'archive' ||
          status === 'draft' ||
          status === 'active' ||
          status === 'under_review' ||
          status === 'completed'
        ) {
          campaigns = await this.campaignService.getMarketerStatusCampaigns(
            marketer.id,
            skip,
            limit,
            status,
          );
          totalCount =
            await this.campaignService.getMarketerStatusCampaignsCount(
              marketer.id,
              status,
            );
        }

        const currentPage = page;
        const lastPage = Math.ceil(totalCount / limit);
        const pagination = {
          currentPage,
          lastPage,
        };
        const removeTimestampCampaign = removeTimestampWithoutNull(campaigns);
        res.status(201).send({
          data: {
            navCampaignStatusCount,
            campaigns,
            pagination,
          },
        });
      } else {
        res.status(401).send({
          data: { message: 'You Do not have access for this route' },
        });
      }
    } catch (error) {
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }

  @Post('/create-new')
  async create_New_Campaign(
    @Body() createCampaignDto: CreateNewCampaignDto,
    @Res() res: Response,
    @Req() req: Request,
  ) {
    try {
      const user_id = req['id'];
      if (!user_id) {
        throw new HttpException(
          'Please login as marketer',
          HttpStatus.BAD_REQUEST,
        );
      }
      const marketer = await this.marketerService.findMarketerByUserId(user_id);
      if (marketer && marketer.user && marketer.user.role === Roles.Marketer) {
        const {
          niches_category_id,
          influencer_category,
          number_of_influencer,
          languagesIds,
          locationIds,
          tentative_budget,
          product_images,
          product_name,
          product_price,
          product_purchase_link,
          product_seeding,
          applicationStartDate,
          lastDayToApproveInfluencer,
          contentVerification,
          LastDayOfContentPost,
          platform,
          reels,
          story_with_link,
          video_post,
          static_post,
          dedicated_video,
          integrated_video,
          shorts,
          influencer_languagesIds,
          influencer_locationIds,
          deliverable_details,

          ...newCampaignDto
        } = createCampaignDto;

        const product = {
          product_images,
          product_name,
          product_price,
          product_purchase_link,
          product_seeding,
        };

        const dates = {
          applicationStartDate,
          lastDayToApproveInfluencer,
          contentVerification,
          LastDayOfContentPost,
        };

        const AllNichesCategories =
          await this.campaignService.findAllNichesById(niches_category_id);

        const AllLanguagesForInfluencer =
          await this.campaignService.findAllLanguagesByIds(
            influencer_languagesIds,
          );
        const AllLocationsForInfluencer: Geographic_location[] =
          await this.campaignService.findAllLocationsByIds(
            influencer_locationIds,
          );
        const InfluencerCategory =
          await this.campaignService.findInfluencerCategory(
            influencer_category,
          );
        const NumberOfInfluencer =
          await this.campaignService.findNumberOfInfluencer(
            number_of_influencer,
          );
        const AllLanguages = await this.campaignService.findAllLanguagesByIds(
          languagesIds,
        );
        const AllLocations: Geographic_location[] =
          await this.campaignService.findAllLocationsByIds(locationIds);
        const TentativeBudget = await this.campaignService.findTentativeBudget(
          tentative_budget,
        );
        const ig = { reels, story_with_link, video_post, static_post };

        const yt = { dedicated_video, integrated_video, shorts };

        const event_dates = await this.campaignService.createEventDate(dates);
        const campaign_product =
          await this.campaignService.createCampaignProduct(product);
        let ig_deliverables: InstagramDeliverables;
        let yt_deliverables: YoutubeDeliverables;

        if (platform === PlatformEnum.Instagram) {
          ig_deliverables =
            await this.campaignService.createCampaignIgDeliverables(ig);
        } else if (platform === PlatformEnum.Youtube) {
          yt_deliverables =
            await this.campaignService.createCampaignYtDeliverables(yt);
        }

        const NewCampaign = await this.campaignService.createNew_Campaign(
          {
            ...newCampaignDto,
            platform,
          },
          AllNichesCategories,
          InfluencerCategory,
          NumberOfInfluencer,
          AllLanguages,
          AllLocations,
          TentativeBudget,
          event_dates,
          campaign_product,
          ig_deliverables,
          yt_deliverables,
          marketer,
          AllLocationsForInfluencer,
          AllLanguagesForInfluencer,
        );

        await Promise.all(
          deliverable_details.map(async (deliverable) => {
            const deliverData =
              await this.campaignService.createCampaignIgDeliverablesForInsight(
                deliverable.deliverableName,
                deliverable.deliverableDescription,
                deliverable.media_type,
                NewCampaign,
              );
            return deliverData;
          }),
        );

        res.status(201).send({
          message: 'campaign Posted',
        });
      } else
        throw new HttpException(
          'Please Fill Marketer require filed in for profile (Company_name and Designation)',
          HttpStatus.BAD_REQUEST,
        );
    } catch (error) {
      res.status(500).send(error);
    }
  }

  /**
   * getAllCollaborationDetails
   * find campaign related all collaborators details
   * @param req
   * @param res
   * @param id
   */
  @Get('campaign-collabs/:id')
  async getAllCollaborationDetails(
    @Req() req: Request,
    @Res() res: Response,
    @Param('id', ParseIntPipe) id: number,
  ) {
    try {
      const user_id = req['id'];
      if (!user_id)
        throw new HttpException(
          'registered user not found',
          HttpStatus.BAD_REQUEST,
        );
      const marketer = await this.marketerService.findMarketerByUserId(user_id);
      if (marketer && marketer.user.role === Roles.Marketer) {
        const collaborators = await this.campaignService.findAllCampaignCollabs(
          id,
        );
        res.status(200).send({ data: collaborators });
      }
    } catch (error) {
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }

  @Post('/influencer-collaboration/:id')
  async changeStatusOfInfluencerForCollaborations(
    @Req() req: Request,
    @Res() res: Response,
    @Body() statusCollaborationDto: changeStatusOfInfluencerCollaborationDto,
    @Param('id', ParseIntPipe) id: number,
  ) {
    try {
      const user_id = req['id'];
      if (!user_id)
        throw new HttpException(
          'registered user not found ',
          HttpStatus.BAD_REQUEST,
        );
      const marketer = await this.marketerService.findMarketerBrandByUserId(
        user_id,
      );
      if (marketer && marketer.user.role === Roles.Marketer) {
        const campaignCollaboration =
          await this.campaignService.getCollaborationStatusById(id);
        if (
          campaignCollaboration.status.toLowerCase() ===
          statusCollaborationDto.status.toLowerCase()
        ) {
          res.status(409).send({
            message: `Influencer already ${statusCollaborationDto.status} for this campaign`,
          });
        } else {
          if (statusCollaborationDto.status.toLowerCase() === 'hired') {
            res.status(400).send({ message: 'Bad Request' });
          } else {
            const updatedCollaborationStatus =
              await this.campaignService.updateInfluencerCampaignStatus(
                id,
                statusCollaborationDto.status,
              );

            const NotificationDetails =
              await this.campaignService.getCampaignStatusNotificationDetails(
                marketer.id,
              );
            const influencerUser =
              await this.influencerService.findInfluencerById(
                campaignCollaboration.influencer.id,
              );

            const notificationData =
              await this.notificationService.createNewSingleInfluencerNotification(
                NotificationDetails.brand_name,
                `Campaign ${statusCollaborationDto.status}`,
                `Your Campaign collaboration status has been changed to ${
                  statusCollaborationDto.status
                } by ${
                  marketer.brand_details.brand_name
                    ? marketer.brand_details.brand_name
                    : marketer.user.first_name
                } LLC.`,
                NotificationDetails.marketer.company_logo,
                influencerUser.user,
              );
            const notificationCount =
              await this.notificationService.getUnreadNotificationCountForUser(
                influencerUser.user.id,
              );
            const message = `${notificationCount}`;
            const recipientId = `${notificationData.notificationFor[0].id}`;
            await this.notificationsGateway.sendNotificationToUser({
              message,
              recipientId,
            });
            res.status(201).send({ message: 'updated' });
          }
        }
      } else {
        throw new HttpException(
          'Registered marketer not found ',
          HttpStatus.BAD_REQUEST,
        );
      }
    } catch (error) {
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }

  @Get('/collab-request')
  async GetCampaignCollaborationRequest(
    @Req() req: Request,
    @Res() res: Response,
  ) {
    try {
      const user_id = req['id'];
      if (!user_id) {
        throw new HttpException(
          'registered user not found',
          HttpStatus.BAD_REQUEST,
        );
      }
      const marketer = await this.marketerService.findMarketerByUserId(user_id);
      if (marketer && marketer.user.role === Roles.Marketer) {
        const campaigns =
          await this.campaignService.getAllCampaignCollaborationRequestForAllCampaign(
            marketer.id,
          );

        res.status(200).send({ message: 'success', campaigns });
      } else {
        res
          .status(401)
          .send({ message: 'user does not have access this routs' });
      }
    } catch (error) {
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }

  @Get('/campaign/:id')
  @UseGuards(MarketerGuard)
  async GetSingleCampaign(
    @Req() req: Request,
    @Res() res: Response,
    @Param('id', ParseIntPipe) id: number,
  ) {
    try {
      const user_id = req['id'];
      if (!user_id)
        throw new HttpException(
          'registered user not found ',
          HttpStatus.BAD_REQUEST,
        );
      const marketer = await this.marketerService.findMarketerByUserId(user_id);
      const campaign = await this.campaignService.getCampaignDetailWithId(
        id,
        marketer.id,
      );
      if (!campaign)
        res.status(404).send({
          message: 'Campaign Not Found',
        });
      else res.status(200).send(campaign);
    } catch (error) {
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }

  @Delete(`/delete_campaign/:id`)
  @UseGuards(MarketerGuard)
  async softDeleteCampaign(
    @Req() req: Request,
    @Res() res: Response,
    @Param('id', ParseIntPipe) id: number,
  ) {
    try {
      const user_id = req['id'];
      const campaign = await this.campaignService.findCampaignById(id);
      if (campaign && campaign.is_deleted === false) {
        const marketer = await this.marketerService.findMarketerByUserId(
          user_id,
        );
        await this.campaignService.softDeleteCampaignWithMarketerId(
          id,
          marketer.id,
        );
        res.status(200).send({ message: 'Campaign Deleted' });
      } else {
        res.status(409).send({ message: 'Campaign Already Deleted' });
      }
    } catch (error) {
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }

  @Get('campaign_content/all')
  @UseGuards(MarketerGuard)
  async getAllActiveCampaignForContentApproveRequest(
    @Req() req: Request,
    @Res() res: Response,
  ) {
    let page = Number(req.query.page) || 1;
    let limit = Number(req.query.limit) || 12;
    let skip = (page - 1) * limit;
    const user_id = req['id'];
    try {
      const { campaignContentDetails, totalCampaignCount } =
        await this.campaignService.getAllActiveCampaignWithContentVerification(
          user_id,
          limit,
          skip,
        );
      const currentPage = page;
      const lastPage = Math.ceil(totalCampaignCount / limit);
      const pagination = {
        currentPage,
        lastPage,
      };
      res.status(200).send({ campaignContentDetails, pagination });
    } catch (error) {
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }

  @Get('content/request/:campaignId')
  @UseGuards(MarketerGuard)
  async getAllCampaignContentRequest(
    @Req() req: Request,
    @Res() res: Response,
    @Param('campaignId', ParseIntPipe) campaignId: number,
  ) {
    try {
      let page = Number(req.query.page) || 1;
      let limit = Number(req.query.limit) || 12;
      let skip = (page - 1) * limit;
      const user_id = req['id'];
      const campaign = await this.campaignService.findCampaignById(campaignId);
      if (!campaign) {
        throw new HttpException('campaign not found', HttpStatus.NOT_FOUND);
      }

      const isCampaignCreatedByMarketer =
        await this.campaignService.findCampaignCreatedByMarketer(
          user_id,
          campaignId,
        );

      if (isCampaignCreatedByMarketer) {
        const { content, contentCount } =
          await this.campaignService.findContentRequestByCampaignId(
            campaignId,
            limit,
            skip,
          );

        const currentPage = page;
        const lastPage = Math.ceil(contentCount / limit);
        const pagination = {
          currentPage,
          lastPage,
        };
        res.status(200).send({ content, pagination });
      } else {
        res.status(400).send({ message: 'campaign Not create By marketer' });
      }
    } catch (error) {
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }

  @Get('content/view/:contentId')
  @UseGuards(MarketerGuard)
  async getCampaignDeliverableContentDetails(
    @Req() req: Request,
    @Res() res: Response,
    @Param('contentId', ParseIntPipe) contentId: number,
  ) {
    try {
      const user_id = req['id'];
      const isContentBelongToMarketer =
        await this.campaignService.findContentCanReviewByMarketer(
          user_id,
          contentId,
        );
      if (isContentBelongToMarketer) {
        const content = await this.campaignService.findContentByIdForReview(
          contentId,
        );
        res.status(200).send(content);
      } else {
        res
          .status(400)
          .send({ message: 'Marketer cannot review this content' });
      }
    } catch (error) {
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }

  @Post('content/verify-update/:contentId')
  @UseGuards(MarketerGuard)
  async updateContentVerifyStatus(
    @Req() req: Request,
    @Res() res: Response,
    @Param('contentId', ParseIntPipe) contentId: number,
    @Body() updateContentStatus: UpdateContentStatusDto,
  ) {
    const user_id = req['id'];
    try {
      const isContentBelongToMarketer =
        await this.campaignService.findContentCanReviewByMarketer(
          user_id,
          contentId,
        );
      console.log('is content belong to marketer', isContentBelongToMarketer);
      if (isContentBelongToMarketer) {
        if (
          updateContentStatus.status === campaignDeliverablesStatusEnum.Pending
        ) {
          throw new HttpException(
            'Marketer Cannot update content status As Pending',
            HttpStatus.BAD_REQUEST,
          );
        }
        const updatedContentStatus =
          await this.campaignService.updateContentStatusByContentId(
            contentId,
            updateContentStatus,
          );
        res.status(200).send({
          message: `content successfully ${updateContentStatus.status} `,
        });
      } else {
        res
          .status(400)
          .send({ message: 'Marketer cannot review this content' });
      }
    } catch (error) {
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }

  @Get('campaign/payment_installment/:installmentId')
  @UseGuards(MarketerGuard)
  async getInstallmentPaymentById(
    @Req() req: Request,
    @Res() res: Response,
    @Param('installmentId', ParseIntPipe) installmentId: number,
  ) {
    const marketerUser = req['id'];
    try {
      const installment = await this.campaignService.findInstallmentPaymentById(
        installmentId,
        marketerUser,
      );
      res.status(200).send(installment);
    } catch (error) {
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }

  //reporting Apis

  @Get('/report/kpi/:id')
  @UseGuards(MarketerGuard)
  async findCampaignReport(
    @Req() req: Request,
    @Res() res: Response,
    @Param('id', ParseIntPipe) id: number,
  ) {
    try {
      const user_id = req['id'];
      if (!user_id) {
        throw new HttpException(
          'registered user not found.',
          HttpStatus.BAD_REQUEST,
        );
      }
      const campaign = await this.campaignService.getCampaignReport(id);
      res.status(200).send(campaign);
    } catch (error) {
      res.status(500).send(error);
    }
  }

  @Get('report/influencer_board/:campaignId')
  @UseGuards(MarketerGuard)
  async getInfluencerLeaderBoardReport(
    @Req() req: Request,
    @Res() res: Response,
    @Param('campaignId', ParseIntPipe) campaignId: number,
  ) {
    const marketerUser = req['id'];
    try {
      const isMarketerCampaign =
        await this.campaignService.findIsThisCampaignBelongToMarketer(
          campaignId,
          marketerUser,
        );
      if (isMarketerCampaign) {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const { key, orderBy } = req.query;
        const filterConfig = {
          ...(typeof key === 'string' && { key }),
          ...(typeof orderBy === 'string' && {
            orderBy: orderBy as 'ASC' | 'DESC',
          }),
        } as {
          key: string;
          orderBy: 'ASC' | 'DESC';
        };
        const { influencerLeaderBoard, influencerCount } =
          await this.campaignService.findCampaignInfluencerLeaderBoardForReporting(
            campaignId,
            limit,
            skip,
            filterConfig,
          );
        const influencerLeaderBoardReport = influencerLeaderBoard.map(
          (collab) => {
            const summary: {
              amount: number;
              impressions: number;
              total_interactions: number;
              reach: number;
              engagement_rate: number;
            } = {
              impressions: 0,
              total_interactions: 0,
              reach: 0,
              amount: 0,
              engagement_rate: 0,
            };
            collab.collab_pricing.map((collabPricing) => {
              if (collabPricing.deliverable.media_type === 'post') {
                collabPricing.deliverable.post_media_insights.map((insight) => {
                  summary.impressions += insight.impressions;
                  summary.total_interactions += insight.total_interactions;
                  summary.reach += insight.reach;
                  summary.amount += collabPricing.amount;
                });
              }
              if (collabPricing.deliverable.media_type === 'story') {
                collabPricing.deliverable.story_media_insights.forEach(
                  (insight) => {
                    summary.impressions += insight.impressions;
                    summary.total_interactions += insight.total_interactions;
                    summary.reach += insight.reach;
                    summary.amount += collabPricing.amount;
                  },
                );
              }
            });
            summary.engagement_rate =
              summary.impressions > 0
                ? parseFloat(
                    (
                      (summary.total_interactions /
                        (collab.influencer.instagram &&
                        collab.influencer.instagram[0]
                          ? collab.influencer.instagram[0].followers
                          : summary.impressions)) *
                      100
                    ).toFixed(2),
                  )
                : 0;
            const {
              id,
              status,
              campaign,
              influencer,
              collab_pricing,
              ...rest
            } = collab;
            return { id, status, campaign, influencer, ...rest, summary };
          },
        );
        const lastPage = Math.ceil(influencerCount / limit);
        const pagination = {
          page,
          lastPage,
        };
        res.status(200).send({
          influencerLeaderBoardReport,
          pagination,
        });
      } else {
        res.status(400).send({ message: 'Campaign Not Belong to you' });
      }
    } catch (error: any) {
      console.log(error);
      res.status(500).send(error);
    }
  }

  @Get('report/content_break/:deliverableId')
  @UseGuards(MarketerGuard)
  async getContentBreakDownReport(
    @Req() req: Request,
    @Res() res: Response,
    @Param('deliverableId', ParseIntPipe) deliverableId: number,
  ) {
    const marketerUser = req['id'];
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    try {
      const campaignId = Number(req.query.campaign_id);
      const { contentInsights, totalCount } =
        await this.campaignService.findCampaignDeliverableAllContentInsights(
          deliverableId,
          marketerUser,
        );
      if (contentInsights) {
        const lastPage = Math.ceil(totalCount / limit);
        const pagination = {
          page,
          lastPage,
          totalResult: totalCount,
        };
        res.status(200).send({ contentInsights, pagination });
      } else {
        res.status(200).send({ message: 'Not Get Any Data' });
      }
    } catch (error) {
      res.status(400).send({ error });
    }
  }
}
