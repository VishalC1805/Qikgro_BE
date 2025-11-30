import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Inject,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Request, Response } from 'express';
import * as otpGenerator from 'otp-generator';
import { InfluencerBankDetails } from 'src/influencers/dtos/influencerBankDetails.dto';
import { InstagramPricingDto } from 'src/influencers/dtos/instagramPricing.dto';
import { PersonalDetailsUpdateDto } from 'src/influencers/dtos/personalDetailsUpdate.dto';
import { InfluencersService } from 'src/influencers/services/influencers/influencers.service';
import { Roles } from 'src/typeorm/user.entity';
import { InfluencerGuard } from 'src/utils/guard/influencer.guard';
import { getProfileImagesUrl } from 'src/utils/helpers/getImageUrl.utils';

@Controller('api/influencer')
export class InfluencersController {
  constructor(
    @Inject('INFLUENCER_SERVICE')
    private readonly influencerService: InfluencersService,
  ) {}

  @Get('/')
  async getAllInfluencer() {
    return this.influencerService.getInfluencer();
  }

  @Get('/user/:id')
  async getInfluencerById(@Param('id', ParseIntPipe) id: number) {
    const influencer = await this.influencerService.findInfluencerById(id);
    if (influencer) return influencer;
    else throw new HttpException(`Influencer not found!`, HttpStatus.NOT_FOUND);
  }

  @Post('/profile/instagram/auth-manually')
  async instagramAccount(
    @Req() req: Request,
    @Res() res: Response,
    @Body() instagram_userName: string,
  ) {
    try {
      const id = req['id'];
      const influencer = await this.influencerService.findInfluencerByUserId(
        id,
      );

      if (!influencer) {
        throw new HttpException(
          'not authorized, user not a Influence',
          HttpStatus.UNAUTHORIZED,
        );
      }
      const instagram_basic_account =
        await this.influencerService.findInstagramByInfluencerId(influencer.id);

      if (!instagram_basic_account) {
        const otp = this.generateOTP();
        const instagramRequested =
          await this.influencerService.createInstagramRequest(
            instagram_userName,
            otp,
            influencer,
          );

        res.status(201).send({
          message: 'created',
          data: {
            otp: otp,
            RedirectedInstagramUrl:
              'https://www.instagram.com/p/CstJgRYvuS4/?utm_source=ig_web_copy_link',
          },
        });
      }
    } catch (error) {
      throw new Error(error);
    }
  }
  private generateOTP(): string {
    return otpGenerator.generate(6, {
      digits: true,
      lowerCaseAlphabets: false,
      upperCaseAlphabets: false,
      specialChars: false,
    });
  }

  @Get('personal_details')
  async getPersonalDetails(@Req() req: Request, @Res() res: Response) {
    try {
      const user_id = req['id'];

      if (!user_id) {
        throw new HttpException(
          'Please login As Influencer',
          HttpStatus.BAD_REQUEST,
        );
      }
      const influencer =
        await this.influencerService.findInfluencerByUserIdWithUserData(
          user_id,
        );
      if (
        influencer &&
        influencer.user &&
        influencer.user.role === Roles.Influencer
      ) {
        const personal_details =
          await this.influencerService.findPersonalDetailsOfInfluencer(
            influencer.id,
          );
        let imageUrl;
        if (personal_details && personal_details.user.profile_picture) {
          imageUrl = personal_details.user.profile_picture.find(
            (image) => image.is_active,
          );
          if (!imageUrl) {
            imageUrl = {
              img_name: 'd44ad016-a24c-4f6f-9a84-d9cc9bae96b4user.png',
              img_url: await getProfileImagesUrl(
                'd44ad016-a24c-4f6f-9a84-d9cc9bae96b4user.png',
              ),
            };
          }
        }
        const data = {
          ...personal_details,
          user: {
            ...personal_details.user,
            profile_picture: imageUrl,
          },
        };

        res.status(200).send({
          ...data,
        });
      }
    } catch (error) {
      res.status(400).send({
        message: 'bad request',
      });
    }
  }

  @Get('/profile_form-data')
  async getInfluencerProfileFormData(@Res() res: Response) {
    try {
      const formData = await this.influencerService.getAllFromRelationalData();
      res.status(200).send(formData);
    } catch (error) {
      res.status(error.status).send({ message: error.message });
    }
  }

  @Put('/personal_details-update')
  async updateUserById(
    @Req() req: Request,
    @Body() personalDetailsUpdateDto: PersonalDetailsUpdateDto,
    @Res() res: Response,
  ) {
    try {
      const user_id = req['id'];
      if (!user_id) {
        throw new HttpException(
          'Please login As Influencer',
          HttpStatus.BAD_REQUEST,
        );
      }

      const influencer =
        await this.influencerService.findInfluencerByUserIdWithUserData(
          user_id,
        );
      if (
        influencer &&
        influencer.user &&
        influencer.user.role === Roles.Influencer
      ) {
        const updatedInfluencer =
          await this.influencerService.updatePersonalInformation(
            personalDetailsUpdateDto,
            influencer,
          );

        res.status(201).send({
          message: 'Personal info updated',
        });
      } else
        throw new HttpException(
          'you are not authorize to update ',
          HttpStatus.BAD_REQUEST,
        );
    } catch (error) {
      res.status(error.status).send(error.message);
    }
  }

  @Post('/instagram_update_pricing')
  @UseGuards(InfluencerGuard)
  async updateInfluencerInstagramPricing(
    @Req() req: Request,
    @Res() res: Response,
    @Body() instagramPricingDto: InstagramPricingDto,
  ) {
    try {
      const user_id = req['id'];
      const influencerServicePricing =
        await this.influencerService.findInfluencerServicePricingByUserId(
          user_id,
        );
      if (influencerServicePricing.influencer_pricing === null) {
        const emptyInstagramServicePrice =
          await this.influencerService.initializeEmptyPrice(
            influencerServicePricing,
          );
        if (emptyInstagramServicePrice) {
          const instagramServicePrice =
            await this.influencerService.updateInstagramPricing(
              emptyInstagramServicePrice.id,
              instagramPricingDto,
            );
          res.status(201).send({
            message: 'create a new service price',
            instagramServicePrice,
          });
        }
      } else {
        const instagramServicePricing =
          await this.influencerService.findInstagramServicePricingByInfluencerServicePricing(
            influencerServicePricing.influencer_pricing.id,
          );
        const instagramServicePrice =
          await this.influencerService.updateInstagramPricing(
            instagramServicePricing.instagram_service_price.id,
            instagramPricingDto,
          );
        res.status(200).send({ message: 'success', influencerServicePricing });
      }
    } catch (error) {
      res.status(402).send(error);
    }
  }

  @Get('influencer_pricing')
  @UseGuards(InfluencerGuard)
  async getInfluencerServicePricing(@Req() req: Request, @Res() res: Response) {
    try {
      const user_id = req['id'];
      const influencerServicePricing =
        await this.influencerService.findInfluencerServicePricingByUserId(
          user_id,
        );
      if (influencerServicePricing.influencer_pricing === null) {
        res.status(200).send({
          message: 'pricing fetch successfully',
          InstagramServicePrice: null,
        });
      } else {
        const instagramServicePrice =
          await this.influencerService.findInstagramPricingByInfluencerPricingId(
            influencerServicePricing.influencer_pricing.id,
          );
        res.status(200).send({
          message: 'pricing fetch successfully',
          InstagramServicePrice: instagramServicePrice,
        });
      }
    } catch (error: any) {
      res.status(402).send(error);
    }
  }

  @Post('update_bank_detail')
  @UseGuards(InfluencerGuard)
  async updateBankDetailsForInfluencer(
    @Req() req: Request,
    @Res() res: Response,
    @Body() influencerBankDetails: InfluencerBankDetails,
  ) {
    try {
      const user_id = req['id'];
      const influencerDetails =
        await this.influencerService.findInfluencerBankDetails(user_id);

      if (influencerDetails) {
        if (influencerDetails.bank_detail) {
          await this.influencerService.updateInfluencerBankDetail(
            influencerBankDetails,
            influencerDetails.bank_detail.id,
          );
        } else {
          await this.influencerService.saveNewBankDetails(
            influencerDetails.id,
            influencerBankDetails,
          );
        }

        res.status(200).send({ message: 'Profile Update successfully' });
      } else {
        res.status(400).send({ message: 'influencer Not found' });
      }
    } catch (error) {
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }

  @Get('bank_detail')
  @UseGuards(InfluencerGuard)
  async GetInfluencerBankDetails(@Req() req: Request, @Res() res: Response) {
    try {
      const user_id = req['id'];
      const bankDetails =
        await this.influencerService.findInfluencerBankDetailsByUserId(user_id);
      res.status(200).send(bankDetails.bank_detail);
    } catch (error) {
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }


  

  @Post('update_address')
  @UseGuards(InfluencerGuard)
  async updateInfluencerAddress(@Req() req: Request, @Res() res: Response) {
    try {
      const user_id = req['id'];
    } catch (error) {}
  }
}
