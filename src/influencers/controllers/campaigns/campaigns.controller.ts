import {
  Body,
  Controller,
  HttpException,
  Inject,
  Param,
  ParseIntPipe,
  Post,
  HttpStatus,
  Req,
  Res,
  Get,
  UsePipes,
  UseGuards,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { FileUploaderService } from 'src/file-uploader/services/file-uploader/file-uploader.service';
import {
  AgreementStatusDto,
  CampaignDeliverableDto,
} from 'src/influencers/dtos/campaignDeliverable.dto';
import { ValidateCollabsActionPipe } from 'src/influencers/pipes/collaborations.validate-action.pipe';
import { CampaignsService } from 'src/influencers/services/campaigns/campaigns.service';
import { InfluencersService } from 'src/influencers/services/influencers/influencers.service';
import { Roles } from 'src/marketers/controllers/campaigns/campaigns.controller';
import { PlatformEnum } from 'src/typeorm/marketer/campaign.entity';
import { marketerCampaignStatus } from 'src/typeorm/marketer/campaign_collaborations_status.entity';
import { InfluencerGuard } from 'src/utils/guard/influencer.guard';
import { removeTimestampWithoutNull } from 'src/utils/helpers/removeTimeStamp';

@Controller('api/influencer_campaigns')
export class CampaignsController {
  constructor(
    @Inject('CAMPAIGN_SERVICES')
    private readonly campaignServices: CampaignsService,

    @Inject('INFLUENCER_SERVICE')
    private readonly influencerService: InfluencersService,

    @Inject('FILE_UPLOADER_SERVICES')
    private readonly fileUploaderService: FileUploaderService,
  ) {}

  @Get('/campaigns')
  async getCampaignsForInfluencer(@Req() req: Request, @Res() res: Response) {
    try {
      const user_id = req['id'];
      if (!user_id)
        throw new HttpException(
          'registered user not found ',
          HttpStatus.BAD_REQUEST,
        );
      let page = Number(req.query.page) || 1;
      let limit = Number(req.query.limit) || 10;
      let sort = String(req.query.sort) || 'newest-first';
      let sortCampaign = sort === 'oldest-first' ? 'ASC' : 'DESC';
      let platform =
        req.query.platform !== undefined ? String(req.query.platform) : null;
      let skip = (page - 1) * limit;
      const influencer =
        await this.influencerService.findInfluencerByUserIdWithUserData(
          user_id,
        );
      if (
        influencer &&
        influencer.user &&
        influencer.user.role === Roles.Influencer
      ) {
        const totalCount =
          await this.campaignServices.geActiveCampaignTotalCount('active');
        const campaigns = await this.campaignServices.getCampaignsByPages(
          skip,
          limit,
          sortCampaign,
          platform,
        );
        const currentPage = page;
        const lastPage = Math.ceil(totalCount / limit);
        const pagination = {
          currentPage,
          lastPage,
        };
        res.status(201).send({
          data: { campaigns, pagination },
        });
      } else {
      }
    } catch (error) {
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }

  @Get('/campaign/:id')
  async getCampaignForInfluencerById(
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
      const influencer =
        await this.influencerService.findInfluencerByUserIdWithUserData(
          user_id,
        );

      if (
        influencer &&
        influencer.user &&
        influencer.user.role === Roles.Influencer
      ) {
        const { campaign, userCollabCount } =
          await this.campaignServices.getCampaignDetailsWithId(id);

        if (!campaign)
          res.status(404).send({
            message: 'Campaign Not Found',
          });
        else {
          res
            .status(200)
            .send({ ...campaign, campaignUserAction: userCollabCount });
        }
      } else {
        res
          .status(401)
          .send({ message: 'you are not authorized to view this' });
      }
    } catch (error) {
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }

  @Post('/apply_campaign/:id')
  @UseGuards(InfluencerGuard)
  async applyCampaign(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    try {
      const campaign_Id = id;
      const user_id = req['id'];
      const isCampaignIsActive =
        await this.campaignServices.findIsCampaignIsActive(id);
      if (!isCampaignIsActive) {
        throw new HttpException(
          'Campaign Is Not Active OR Campaign is Not Accept any more collaboration request',
          HttpStatus.BAD_REQUEST,
        );
      }
      if (!user_id) {
        throw new HttpException(
          'Please login as influencer',
          HttpStatus.BAD_REQUEST,
        );
      }
      const influencer =
        await this.influencerService.findInfluencerByUserIdWithUserData(
          user_id,
        );

      const isCampaignAppliedByUser =
        await this.campaignServices.getCampaignStatusByInfluencerId(
          influencer.id,
          campaign_Id,
        );

      if (isCampaignAppliedByUser) {
        res
          .status(409)
          .send({ message: 'campaign Already Applied by influencer' });
      } else {
        const campaign = await this.campaignServices.getCampaignById(
          campaign_Id,
        );
        if (campaign) {
          const appliedCampaignCollab =
            await this.campaignServices.applyCampaignStatus(
              campaign,
              influencer,
            );
          await this.campaignServices.addCampaignIgDeliverables(
            campaign.id,
            appliedCampaignCollab,
          );
          res.status(200).send({
            message: 'applied for campaign',
          });
        } else {
          res.status(404).send({ message: 'campaign Not found' });
        }
      }
    } catch (error) {
      // throw new Error(error.message);
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }

  @Get('/my-collaborations/:status')
  @UsePipes(new ValidateCollabsActionPipe())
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
      const influencer =
        await this.influencerService.findInfluencerByUserIdWithUserData(
          user_id,
        );
      if (
        influencer &&
        influencer.user &&
        influencer.user.role === Roles.Influencer
      ) {
        const navCampaignCollaborationStatusCode =
          await this.campaignServices.getInfluencerAllCollaborationCount(
            influencer.id,
          );
        let collabs = [];
        let totalCount = 0;
        if (status === 'all') {
          collabs = await this.campaignServices.getInfluencerAllCollabs(
            influencer.id,
            skip,
            limit,
          );

          totalCount = await this.campaignServices.getInfluencerCollabsCount(
            influencer.id,
          );
        } else if (
          status === 'applied' ||
          status === 'selected' ||
          status === 'hired' ||
          status === 'completed' ||
          status === 'rejected'
        ) {
          collabs = await this.campaignServices.getInfluencerAllCollabsByStatus(
            influencer.id,
            skip,
            limit,
            status,
          );
          totalCount =
            await this.campaignServices.getInfluencerCollabsCountByStatus(
              influencer.id,
              status,
            );
        }

        const currentPage = page;
        const lastPage = Math.ceil(totalCount / limit);
        const pagination = {
          currentPage,
          lastPage,
        };
        res.status(201).send({
          data: { navCampaignCollaborationStatusCode, collabs, pagination },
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

  @Get('/collab/:id')
  async getCampaignCollabWithCampaignId(
    @Param('id', ParseIntPipe) id: number,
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
      const influencer =
        await this.influencerService.findInfluencerByUserIdWithUserData(
          user_id,
        );
      if (
        influencer &&
        influencer.user &&
        influencer.user.role === Roles.Influencer
      ) {
        const campaign =
          await this.campaignServices.getCampaignWithInfluencerCollab(
            id,
            influencer.id,
          );
        res
          .status(200)
          .send({ campaign: removeTimestampWithoutNull(campaign) });
      } else {
        res.status(500).send({ message: 'campaign Status' });
      }
    } catch (error) {
      res.status(500).send({ message: 'campaign Status' });
    }
  }

  @Post('/campaign_deliverables')
  @UseGuards(InfluencerGuard)
  async createDeliverablesInsight(
    @Body() campaignDeliverableDto: CampaignDeliverableDto,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    try {
      const user_id = req['id'];
      const influencer =
        await this.influencerService.findInfluencerByUserIdWithUserData(
          user_id,
        );
      const { deliverablePlatform, campaign_id, deliverable_id } =
        campaignDeliverableDto;
      const collab_status =
        await this.campaignServices.getCollabStatusOfCampaignWithInfluencerId(
          influencer.id,
          campaign_id,
        );
      if (
        collab_status &&
        collab_status.status === marketerCampaignStatus.HIRED
      ) {
        if (deliverablePlatform === PlatformEnum.Instagram) {
          // const savedDeliverableLink = await this.campaignServices.
        } else if (deliverablePlatform === PlatformEnum.Youtube) {
        }
      } else {
        res.status(401).send({
          data: { message: 'You are not hired for this campaign' },
        });
      }
    } catch (error) {
      console.log(error);
    }
  }

  @Get('/campaign_collab/:id')
  @UseGuards(InfluencerGuard)
  async findInfluencerCampaignContentDeliverable(
    @Req() req: Request,
    @Res() res: Response,
    @Param('id', ParseIntPipe) id: number,
  ) {
    try {
      const user_id = req['id'];
      const validateInfluencer =
        await this.campaignServices.findInfluencerCollaborationWithCampaign(
          user_id,
          id,
        );
      if (!validateInfluencer) {
        res.status(400).send({
          message: `User not  hired for campaign`,
        });
      } else {
        const deliverableDetails =
          await this.campaignServices.findCampaignContentDeliverable(id);
        res.status(200).send({
          message: `campaign collab`,
          data: deliverableDetails,
          data2: validateInfluencer,
        });
      }
    } catch (error) {
      res.status(401).send({
        data: { message: error },
      });
    }
  }

  @Post('uploadDeliverable/:id')
  @UseGuards(InfluencerGuard)
  async uploadDeliverableContent(
    @Req() req: Request,
    @Res() res: Response,
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 20 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: /(jpg|jpeg|png|webp|mp4)$/ }),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    try {
      const user_id = req['id'];
      console.log('USER_IUD', user_id);
      const validateInfluencer =
        await this.campaignServices.findInfluencerCollaborationWithCampaign(
          user_id,
          id,
        );

      if (!validateInfluencer) {
        res.status(400).send({
          message: `User not hired for campaign, and cannot send deliverable`,
        });
      } else {
        const contentDeliverable =
          await this.campaignServices.findIsCampaignDeliverablePending(
            id,
            validateInfluencer.campaign.collaboration[0].id,
          );
        if (!contentDeliverable) {
          const data = await this.fileUploaderService.upload(
            file.originalname,
            file.buffer,
          );
          if (data.response.$metadata.httpStatusCode === 200) {
            const contentName = data.fileName;
            const response = await this.fileUploaderService.saveUploadedImage(
              contentName,
            );
            await this.campaignServices.saveCampaignDeliverableContent(
              response.id,
              id,
              validateInfluencer.campaign.collaboration[0].id,
            );
            res
              .status(201)
              .send({ message: 'Content deliverable send for review' });
          } else {
            res
              .status(400)
              .send({ message: 'Content deliverable failed to upload' });
          }
        } else {
          res
            .status(400)
            .send({ message: 'Your deliverable already pending state' });
        }
      }
    } catch (error) {
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }

  @Get('campaign_agreement/:id')
  @UseGuards(InfluencerGuard)
  async getCampaignAgreement(
    @Req() req: Request,
    @Res() res: Response,
    @Param('id', ParseIntPipe) id: number,
  ) {
    const userId = req['id'];
    try {
      const influencer =
        await this.influencerService.findInfluencerByUserIdWithUserData(userId);
      const isCampaignAppliedByUser =
        await this.campaignServices.getCampaignStatusByInfluencerId(
          influencer.id,
          id,
        );

      if (
        isCampaignAppliedByUser &&
        isCampaignAppliedByUser.status === marketerCampaignStatus.SELECTED
      ) {
        const isInfluencerAgreementCreated =
          await this.campaignServices.findAgreementForInfluencerForCampaign(
            influencer.id,
            id,
          );

        console.log(
          'isInfluencerAgreementCreated',
          isInfluencerAgreementCreated,
        );
        if (isInfluencerAgreementCreated) {
          const getCampaignAgreementForInfluencer =
            await this.campaignServices.findCampaignAgreementForInfluencer(
              id,
              isCampaignAppliedByUser.id,
            );
          res.status(200).send(getCampaignAgreementForInfluencer);
        } else {
          res.status(200).send({
            message: 'no Agreement found',
          });
        }
      } else {
        res.status(200).send({
          message: 'Influencer not selected or shortlisted for campaign',
        });
      }
    } catch (error) {
      console.log('error', error);
      res.status(500).send({ message: error });
    }
  }

  @Post('campaign_agreement/status/:agreementId')
  @UseGuards(InfluencerGuard)
  async setCampaignAgreementInfluencerStatus(
    @Req() req: Request,
    @Res() res: Response,
    @Param('id', ParseIntPipe) agreementId: number,
    @Body() agreementStatusDto: AgreementStatusDto,
  ) {
    const influencerUserId = req['id'];

    try {
    } catch (error) {
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }
}

// {
//   total_payable_amount;total_amount;tds;gst;sgst;first_instalment;second_instalment;first_instalment_date;second_instalment_date;is_first_instalment_paid;
// }
