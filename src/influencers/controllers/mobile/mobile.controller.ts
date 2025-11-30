import {
  Controller,
  Get,
  Req,
  Res,
  Inject,
  UseGuards,
  Post,
  Param,
  Body,
  HttpException,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { CampaignsService } from 'src/influencers/services/campaigns/campaigns.service';
import { Request, Response } from 'express';

import { InfluencersService } from 'src/influencers/services/influencers/influencers.service';
import { InfluencerGuard } from 'src/utils/guard/influencer.guard';
import { InfluencerAddressDto } from 'src/influencers/dtos/personalDetailsUpdate.dto';
import { CampaignStatus } from 'src/influencers/dtos/campaignDeliverable.dto';

@Controller('api/mobile')
export class MobileController {
  constructor(
    @Inject('CAMPAIGN_SERVICES')
    private readonly campaignServices: CampaignsService,

    @Inject('INFLUENCER_SERVICE')
    private readonly influencerService: InfluencersService,
  ) {}

  @Get('campaigns')
  @UseGuards(InfluencerGuard)
  async getCampaignsForInfluencer(@Req() req: Request, @Res() res: Response) {
    try {
      let page = Number(req.query.page) || 1;
      let limit = Number(req.query.limit) || 12;
      const skip = (page - 1) * limit;

      let sort = String(req.query.sort) || 'newest-first';
      let sortCampaign = sort === 'oldest-first' ? 'ASC' : 'DESC';

      const { campaignDetails, campaignCount } =
        await this.campaignServices.getCampaignsForMarketplace(
          skip,
          limit,
          sortCampaign as 'ASC' | 'DESC',
        );

      const filteredCampaignData = campaignDetails.map((campaign) => {
        if (
          campaign.campaign_product &&
          campaign.campaign_product.product_images &&
          campaign.campaign_product.product_images.length > 0
        ) {
          const { campaign_product, ...restCampaign } = campaign;
          return {
            ...restCampaign,
            campaign_picture: campaign_product.product_images[0],
          };
        } else {
          const { campaign_product, ...restCampaign } = campaign;
          return {
            ...restCampaign,
            campaign_picture: null,
          };
        }
      });
      res
        .status(200)
        .send({ message: 'campaign data fetched', filteredCampaignData });
    } catch (error: any) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send({ message, error });
    }
  }

  @Get('small_campaigns')
  @UseGuards(InfluencerGuard)
  async getSmallCampaignsForInfluencer(
    @Req() req: Request,
    @Res() res: Response,
  ) {
    try {
      const user_id = req['id'];
      let page = Number(req.query.page) || 1;
      let limit = Number(req.query.limit) || 12;
      const skip = (page - 1) * limit;

      let sort = String(req.query.sort) || 'newest-first';
      let sortCampaign = sort === 'oldest-first' ? 'ASC' : 'DESC';

      const { campaignDetails, campaignCount } =
        await this.campaignServices.getSmallCampaignsForMarketplace(
          skip,
          limit,
          sortCampaign as 'ASC' | 'DESC',
        );

      const filteredCampaignData = campaignDetails.map((campaign) => {
        if (
          campaign.campaign_product &&
          campaign.campaign_product.product_images &&
          campaign.campaign_product.product_images.length > 0
        ) {
          const { campaign_product, ...restCampaign } = campaign;
          return {
            ...restCampaign,
            campaign_picture: campaign_product.product_images[0],
          };
        } else {
          const { campaign_product, ...restCampaign } = campaign;
          return {
            ...restCampaign,
            campaign_picture: null,
          };
        }
      });
      res
        .status(200)
        .send({ message: 'campaign data fetched', filteredCampaignData });
    } catch (error: any) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send({ message, error });
    }
  }

  @Get('popular_brand_campaign')
  @UseGuards(InfluencerGuard)
  async getCuratedCampaignsForInfluencer(
    @Req() req: Request,
    @Res() res: Response,
  ) {
    try {
      let page = Number(req.query.page) || 1;
      let limit = Number(req.query.limit) || 12;
      const skip = (page - 1) * limit;

      let sort = String(req.query.sort) || 'newest-first';
      let sortCampaign = sort === 'oldest-first' ? 'ASC' : 'DESC';

      const { campaignDetails, campaignCount } =
        await this.campaignServices.getPopularBrandDealsCampaignsForMarketplace(
          skip,
          limit,
          sortCampaign as 'ASC' | 'DESC',
        );

      const filteredCampaignData = campaignDetails.map((campaign) => {
        if (
          campaign.campaign_product &&
          campaign.campaign_product.product_images &&
          campaign.campaign_product.product_images.length > 0
        ) {
          const { campaign_product, ...restCampaign } = campaign;
          return {
            ...restCampaign,
            campaign_picture: campaign_product.product_images[0],
          };
        } else {
          const { campaign_product, ...restCampaign } = campaign;
          return {
            ...restCampaign,
            campaign_picture: null,
          };
        }
      });
      res
        .status(200)
        .send({ message: 'campaign data fetched', filteredCampaignData });
    } catch (error: any) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send({ message, error });
    }
  }
  @Get('curated_collab')
  @UseGuards(InfluencerGuard)
  async getPopularBrandsCampaignsForInfluencer(
    @Req() req: Request,
    @Res() res: Response,
  ) {
    try {
      let page = Number(req.query.page) || 1;
      let limit = Number(req.query.limit) || 12;
      const skip = (page - 1) * limit;

      let sort = String(req.query.sort) || 'newest-first';
      let sortCampaign = sort === 'oldest-first' ? 'ASC' : 'DESC';

      const { campaignDetails, campaignCount } =
        await this.campaignServices.getCuratedCampaignsForMarketplace(
          skip,
          limit,
          sortCampaign as 'ASC' | 'DESC',
        );

      const filteredCampaignData = campaignDetails.map((campaign) => {
        if (
          campaign.campaign_product &&
          campaign.campaign_product.product_images &&
          campaign.campaign_product.product_images.length > 0
        ) {
          const { campaign_product, ...restCampaign } = campaign;
          return {
            ...restCampaign,
            campaign_picture: campaign_product.product_images[0],
          };
        } else {
          const { campaign_product, ...restCampaign } = campaign;
          return {
            ...restCampaign,
            campaign_picture: null,
          };
        }
      });
      res
        .status(200)
        .send({ message: 'campaign data fetched', filteredCampaignData });
    } catch (error: any) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send({ message, error });
    }
  }

  @Get('all-campaigns')
  @UseGuards(InfluencerGuard)
  async getAllCampaignsForInfluencer(
    @Req() req: Request,
    @Res() res: Response,
  ) {
    try {
      const page = Number(req.query.page) || 1;

      const limit = Number(req.query.limit) || 12;
      const skip = (page - 1) * limit;
      const { campaign_name, niche_id, city_id, state, platform } = req.query;

      const filterConfig = {
        ...(typeof campaign_name === 'string' && { campaign_name }),
        ...(typeof platform === 'string' && {
          platform: platform as 'all' | 'instagram' | 'youtube',
        }),
        ...(typeof state === 'string' && { state }),
        ...(typeof niche_id === 'string' &&
          !isNaN(parseInt(niche_id, 10)) && {
            niche_id: parseInt(niche_id, 10),
          }),
        ...(typeof city_id === 'string' &&
          !isNaN(parseInt(city_id, 10)) && {
            city_id: parseInt(city_id, 10),
          }),
      } as {
        campaign_name?: string;
        niche_id?: number;
        city_id?: number;
        state?: string;
        platform?: 'all' | 'instagram' | 'youtube';
      };
      const { campaignDetails, campaignCount } =
        await this.campaignServices.getCampaignForMobileWithFilter(
          skip,
          limit,
          filterConfig,
        );

      const filteredCampaignData = campaignDetails.map((campaign) => {
        if (
          campaign.campaign_product &&
          campaign.campaign_product.product_images &&
          campaign.campaign_product.product_images.length > 0
        ) {
          const { campaign_product, ...restCampaign } = campaign;
          return {
            ...restCampaign,
            campaign_picture: campaign_product.product_images[0],
          };
        } else {
          const { campaign_product, ...restCampaign } = campaign;
          return {
            ...restCampaign,
            campaign_picture: null,
          };
        }
      });

      const lastPage = Math.ceil(campaignCount / limit);
      const pagination = {
        currentPage: page,
        lastPage,
      };
      res
        .status(200)
        .send({ campaignDetails: filteredCampaignData, pagination });
    } catch (error: any) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send({ message, error });
    }
  }

  @Get('my-campaigns')
  @UseGuards(InfluencerGuard)
  async GetAllInfluencerCollabCampaigns(
    @Req() req: Request,
    @Res() res: Response,
    @Query('status') status: CampaignStatus,
  ) {
    try {
      const user_id = req['id'];

      if (!user_id) {
        throw new HttpException(
          'registered user not found ',
          HttpStatus.BAD_REQUEST,
        );
      }
      let page = Number(req.query.page) || 1;
      let limit = Number(req.query.limit) || 12;
      let skip = (page - 1) * limit;

      const { navCampaignCollaborationStatusCode, collabsData, totalCount } =
        await this.campaignServices.getAllInfluencerCampaignsByUserId(
          user_id,
          status,
          skip,
          limit,
        );

      const filterCollabCampaigns = collabsData.map((Collab) => {
        if (
          Collab.campaign &&
          Collab.campaign.campaign_product &&
          Collab.campaign.campaign_product.product_images &&
          Collab.campaign.campaign_product.product_images.length > 0
        ) {
          const { campaign_product, ...restCampaign } = Collab.campaign;
          return {
            ...Collab,
            campaign: {
              ...restCampaign,
              campaign_picture: campaign_product.product_images[0],
            },
          };
        } else {
          const { campaign_product, ...restCampaign } = Collab.campaign;
          return {
            ...Collab,
            campaign: {
              ...restCampaign,
              campaign_picture: null,
            },
          };
        }
      });
      const currentPage = page;
      const lastPage = Math.ceil(totalCount / limit);
      const pagination = {
        currentPage,
        lastPage,
      };
      res.status(201).send({
        navCampaignCollaborationStatusCode,
        collabsData: filterCollabCampaigns,
        pagination,
      });
    } catch (error: any) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send({ message, error });
    }
  }

  @Get('feature_news')
  @UseGuards(InfluencerGuard)
  async GetAllActiveFeatureNewsByOrder(
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const influencerUserId = req['id'];
    try {
      console.log('data', influencerUserId);
      const influencer =
        await this.influencerService.findInfluencerNicheLocationGenderByUserId(
          influencerUserId,
        );
      const {
        niche,
        city,
        user: { gender },
      } = influencer;
      const featureNews =
        await this.influencerService.findFeatureNewsAccordingInfluencer(
          niche,
          city,
          gender,
        );
      res.status(200).send(featureNews);
    } catch (error) {
      res.status(400).send({ message: 'not found' });
    }
  }
  // @Post('/save-campaign/:id')
  // async saveCampaignForInfluencer() {}
  @Get('general_details')
  @UseGuards(InfluencerGuard)
  async getInfluencerGeneralDetail(@Req() req: Request, @Res() res: Response) {
    try {
      const user_id = req['id'];
      const influencer = await this.influencerService.findGeneralDetailsById(
        user_id,
      );
      const profile_picture = influencer.user.profile_picture.find(
        (profile) => profile.is_active === true,
      );
      const general_details = {
        ...influencer.user,
        profile_picture,
      };
      res.status(200).send(general_details);
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send({ message, error });
    }
  }

  @Get('personal_details')
  @UseGuards(InfluencerGuard)
  async getInfluencerPersonalDetails(
    @Req() req: Request,
    @Res() res: Response,
  ) {
    try {
      const user_id = req['id'];
      const influencer =
        await this.influencerService.findPersonalDetailOfInfluencer(user_id);
      res.status(200).send(influencer);
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send({ message, error });
    }
  }

  @Get('pincode_details/:pin_code')
  async getPinCodeTaluk(
    @Res() res: Response,
    @Param('pin_code') pin_code: string,
  ) {
    try {
      if (pin_code.length !== 6) {
        res.status(400).send({
          message:
            'Invalid pin code length. It should be exactly 6 characters long.',
        });
      } else {
        const pinCodeDetails = await this.influencerService.findPinCodeDetails(
          pin_code,
        );
        if (pinCodeDetails) {
          res.status(200).send(pinCodeDetails);
        } else {
          res.status(404).send({ message: 'Pin code not found' });
        }
      }
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send({ message, error });
    }
  }

  @Post('update_address')
  @UseGuards(InfluencerGuard)
  async updateInfluencerAddress(
    @Req() req: Request,
    @Res() res: Response,
    @Body() influencerAddressDto: InfluencerAddressDto,
  ) {
    try {
      const user_id = req['id'];
      const Address = await this.influencerService.findFullAddressByUserId(
        user_id,
      );
      if (Address.addresses === null) {
        await this.influencerService.influencerCreateNewAddress(
          user_id,
          influencerAddressDto,
        );
      } else {
        await this.influencerService.influencerUpdateAddress(
          Address.addresses.id,
          influencerAddressDto,
        );
      }
      res.status(200).send({ message: 'Address successFully saved' });
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send({ message, error });
    }
  }

  @Get('address')
  @UseGuards(InfluencerGuard)
  async getInfluencerAddress(@Req() req: Request, @Res() res: Response) {
    try {
      const user_id = req['id'];
      const Address = await this.influencerService.findFullAddressByUserId(
        user_id,
      );
      const address = Address.addresses;
      res.status(200).send({ address });
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send({ message, error });
    }
  }
}
