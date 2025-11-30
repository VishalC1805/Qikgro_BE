import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Inject,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { CreateMarketerDto } from 'src/marketers/dtos/createMarketerDto';
import { MarketersService } from 'src/marketers/services/marketers/marketers.service';
import { Roles, User } from 'src/typeorm/user.entity';
import { UsersService } from 'src/users/service/users/users.service';
import { Response, Request } from 'express';
import { UpdateBrandData } from 'src/marketers/dtos/createBrandDataDto';
import {
  removeTimestamp,
  removeTimestampWithoutNull,
} from 'src/utils/helpers/removeTimeStamp';
import { InfluencersService } from 'src/influencers/services/influencers/influencers.service';
import { calculateAge } from 'src/utils/helpers/ageCalculator.utils';
import { profileIdsDoNotMatchError } from '@superfaceai/one-sdk';
import { MarketerGuard } from 'src/utils/guard/marketer.guard';

@Controller('api/marketers')
export class MarketersController {
  constructor(
    @Inject('MARKETER_SERVICE')
    private readonly marketerService: MarketersService,

    @Inject('INFLUENCER_SERVICE')
    private readonly influencerService: InfluencersService,
  ) {}

  @Get('/')
  async getAllUsers() {
    return await this.marketerService.getMarketers();
  }

  @Post('/create')
  async createMarketer(
    @Res() res: Response,
    @Req() req: Request,
    @Body() createMarketer: CreateMarketerDto,
  ) {
    try {
      const id = req['id'];
      const user = await this.marketerService.findUserById(id);

      if (user && user.role === Roles.Marketer) {
        const marketerExists = await this.marketerService.findMarketerByUserId(
          user.id,
        );

        if (marketerExists) {
          throw new HttpException(
            'cannot created marketer',
            HttpStatus.CONFLICT,
          );
        }
        await this.marketerService.createMarketer(createMarketer, id);

        res.status(200).send({
          message: 'Marketer created',
        });
      } else {
        throw new HttpException(
          'user is not create account as a marketer.',
          HttpStatus.NOT_ACCEPTABLE,
        );
      }
    } catch (error) {
      res.status(error.status).send(error.message);
    }
  }

  @Post('/brand-update')
  async createMarketerBrandData(
    @Res() res: Response,
    @Req() req: Request,
    @Body() updateBrandData: UpdateBrandData,
  ) {
    try {
      const user_id = req['id'];
      if (!user_id)
        throw new HttpException(
          'registered user not found ',
          HttpStatus.BAD_REQUEST,
        );
      const user = await this.marketerService.findUserById(user_id);
      if (user && user.role === Roles.Marketer) {
        const brandExists =
          await this.marketerService.findMarketerBrandByUserId(user.id);

        if (!brandExists.brand_details) {
          const brand = await this.marketerService.createBrandDetails(
            updateBrandData,
            brandExists,
          );
          res.status(201).send({
            message: 'Brand created',
            Brand: brand,
          });
        } else if (brandExists.brand_details) {
          const updatedBrand = await this.marketerService.updateBrandDetails(
            updateBrandData,
            brandExists,
          );

          if (updatedBrand.affected >= 1)
            res.status(200).send({ message: 'Brand Details Updated' });
        }
      } else {
        throw new HttpException(
          'user is can not create a brand details.',
          HttpStatus.NOT_ACCEPTABLE,
        );
      }
    } catch (error) {
      res.status(500).send('Internal server error');
    }
  }

  @Post('/city')
  async updateLocation(
    @Res() res: Response,
    @Req() req: Request,
    @Body() locationId: number,
  ) {
    try {
      const user_id = req['id'];
      if (!user_id)
        throw new HttpException(
          'registered user not found ',
          HttpStatus.BAD_REQUEST,
        );
      const marketer = await this.marketerService.findMarketerByUserId(user_id);

      if (marketer && marketer.user.role === Roles.Marketer) {
        const UpdatedMarketer =
          await this.marketerService.updateMarketerLocation(
            marketer.id,
            locationId,
          );
        if (UpdatedMarketer.affected >= 1)
          res.status(200).send({ message: 'city data updated' });
      } else {
        res
          .status(400)
          .send({ message: 'user does not have access this routs' });
      }
    } catch (error) {
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }

  @Get('/brand')
  async getBrandDetails(@Res() res: Response, @Req() req: Request) {
    try {
      const user_id = req['id'];
      if (!user_id)
        throw new HttpException(
          'registered user not found ',
          HttpStatus.BAD_REQUEST,
        );
      const marketer = await this.marketerService.findMarketerByUserId(user_id);
      if (marketer && marketer.user.role === Roles.Marketer) {
        const BrandDetails = await this.marketerService.findBrandByMarketer(
          marketer.id,
        );
        if (!BrandDetails) {
          res
            .status(400)
            .send({ BrandDetails, message: 'Cannot Get Brand details' });
        } else {
          res
            .status(200)
            .send({ BrandDetails, message: 'SuccessFully get Brand Details' });
        }
      } else {
        res
          .status(400)
          .send({ message: 'user does not have access this routs' });
      }
    } catch (error) {
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }

  @Get('/influencer-marketplace')
  async getInfluencerForMarketer(@Req() req: Request, @Res() res: Response) {
    try {
      const user_id = req['id'];
      if (!user_id)
        throw new HttpException(
          'registered user not found ',
          HttpStatus.BAD_REQUEST,
        );
      let page = Number(req.query.page) || 1;
      let limit = Number(req.query.limit) || 12;

      let platform =
        req.query.platform !== undefined ? String(req.query.platform) : null;

      let skip = (page - 1) * limit;
      const marketer = await this.marketerService.findMarketerByUserId(user_id);

      if (marketer && marketer.user && marketer.user.role === Roles.Marketer) {
        const { influencer, influencerCount } =
          await this.marketerService.findAllInfluencerForMarketplace(
            skip,
            limit,
            platform,
          );
        const Influencers = influencer.map((user) => {
          const { first_name, last_name, ...rest } = user;
          const youtubeChannelIds = user.influencer?.youtube_channel_ids;
          const instagramIds = user.influencer?.instagram;
          const platform = [];

          if (
            Array.isArray(youtubeChannelIds) &&
            youtubeChannelIds.length > 0
          ) {
            platform.push('youtube');
          }

          if (Array.isArray(instagramIds) && instagramIds.length > 0) {
            platform.push('instagram');
          }

          return {
            ...rest, // Spread the rest of the properties
            platform: platform.length > 0 ? platform : null,
            fullName: `${first_name} ${last_name}`,
          };
        });
        const lastPage = Math.ceil(influencerCount / limit);
        const pagination = {
          page,
          lastPage,
        };

        res.status(201).send({
          data: removeTimestampWithoutNull({ Influencers, pagination }),
        });
      } else {
        res.status(409).send({
          data: { message: 'user Does not have Access this route' },
        });
      }
    } catch (error) {
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }

  @Get('/influencer/:id')
  async getInfluencerByIdForMarketer(
    @Req() req: Request,
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    try {
      const user_id = req['id'];
      if (!user_id)
        throw new HttpException(
          'registered user not found',
          HttpStatus.BAD_REQUEST,
        );
      const marketer = await this.marketerService.findMarketerByUserId(user_id);
      if (marketer && marketer.user && marketer.user.role === Roles.Marketer) {
        const user =
          await this.marketerService.findInfluencerWithIdForMarketplace(id);
        if (!user) {
          res.status(404).send({
            user: { message: 'Influencer not Found' },
          });
        } else {
          const {
            first_name,
            last_name,
            otp,
            otp_timestamp,
            role,
            dob,
            influencer,
            ...rest
          } = user;
          const { instagram, youtube_channel_ids, ...restInfluencerData } =
            influencer;
          const instagramData = Promise.all(
            instagram.map(async (IG) => {
              const profile30DayInsight =
                await this.influencerService.findInstagramDaysInsights(IG.id);
              const IndividualInsight = {
                engagement: [],
                reach: [],
                impressions: [],
                follower_count: [],
                profile_views: [],
              };

              profile30DayInsight.forEach((insight) => {
                IndividualInsight.engagement.push(insight.engagement_rate);
                IndividualInsight.reach.push(insight.reach);
                IndividualInsight.impressions.push(insight.impressions);
                IndividualInsight.profile_views.push(insight.profile_views);
                IndividualInsight.follower_count.push(insight.follower_count);
              });
              const profileDemographyInsightData =
                await this.influencerService.findInstagramAccountInsight(
                  IG.instagram_user_id,
                );
              const media =
                await this.influencerService.findInstagramProfileMedia(IG.id);
              const similarAccount =
                await this.influencerService.findSimilarAccount(
                  influencer.niche.id,
                  id,
                );
              // return { IndividualInsight, profile30DayInsight };
              return {
                overview: {
                  profile: {
                    platform: 'instagram',
                    platformUser_name: IG.instagram_name,
                    biography: IG.biography,
                    profile_picture_url: IG.profile_picture_url,
                    username: IG.username,
                    redirectUrl: `https://www.instagram.com/${IG.username}/`,
                  },
                  followsGrowth: [
                    {
                      name: 'followers',
                      value: '112',
                      growthPercentage: '-1.4',
                      progressTag: 'good',
                    },
                    {
                      name: 'engagement',
                      value: '21.88',
                      growthPercentage: '13.4',
                      progressTag: 'good',
                    },
                    {
                      name: 'following',
                      value: '525',
                      growthPercentage: '246.8',
                      progressTag: 'poor',
                    },
                    {
                      name: 'post frequency',
                      value: '4',
                      growthPercentage: '3',
                      progressTag: null,
                    },
                  ],
                  profileGrowth: {
                    followingGrowth: [
                      { monthOf: 'mar-2024', growthData: [462, 527, 592, 525] },
                      { monthOf: 'feb-2024', growthData: [245, 287, 362, 453] },
                      { monthOf: 'jan-2024', growthData: [192, 198, 202, 220] },
                    ],

                    followersGrowth: [
                      { monthOf: 'mar-2024', growthData: [107, 102, 103, 112] },
                      { monthOf: 'feb-2024', growthData: [103, 103, 105, 110] },
                      { monthOf: 'jan-2024', growthData: [92, 98, 102, 103] },
                    ],
                  },
                },
                audience: profileDemographyInsightData,
                content: media,
                engagement: IndividualInsight.engagement,
                industryComparison: [
                  {
                    reach: {
                      per_post: 780,
                      industryAverage: 500,
                    },
                    view: {
                      per_post: 565,
                      industryAverage: 500,
                    },
                    engagement: {
                      per_post: 6.32,
                      industryAverage: 6.5,
                    },
                    pricing: {
                      per_post: 500,
                      industryAverage: 500,
                    },
                  },
                ],
                similarAccount,
              };
            }),
          );
          const platform = [];
          if (Array.isArray(instagram) && instagram.length > 0) {
            const totalFollowersOnInstagram = instagram.reduce(
              (totalFollowers, obj) => totalFollowers + obj.followers,
              0,
            );
            platform.push({
              platformName: 'instagram',
              platformAudience: totalFollowersOnInstagram,
            });
          }
          if (
            Array.isArray(youtube_channel_ids) &&
            youtube_channel_ids.length > 0
          ) {
            const totalYoutubeSubsCount = youtube_channel_ids.reduce(
              (totalSubs, obj) => totalSubs + parseInt(obj.subscriber_count),
              0,
            );
            platform.push({
              platformName: 'youtube',
              platformAudience: totalYoutubeSubsCount,
            });
          }
          const influencerData = {
            profile: {
              ...rest,
              fullName: `${first_name} ${last_name}`, // Concatenate first_name and last_name
              qg_score: 8.3,
              age: calculateAge(dob),
            },
            influencer: restInfluencerData,
            platform: platform.length > 0 ? platform : null,
            platformData: [...(await instagramData), ...youtube_channel_ids],
          };
          const profile = removeTimestamp(influencerData);
          res.status(201).send(profile);
        }
      } else {
        res.status(409).send({
          data: { message: 'user Does not have Access this route' },
        });
      }
    } catch (error) {
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }

  @Get('influencer-profile/:id')
  @UseGuards(MarketerGuard)
  async getInfluencerProfileById(
    @Req() req: Request,
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    const user_id = req['id'];
    try {
      const influencerBasicProfile =
        await this.marketerService.findInfluencerBasicProfileForMarketer(id);

      const { instagram, youtube_channel_ids, user, ...restInfluencerProfile } =
        influencerBasicProfile;

      const profile = {
        id: user.id,
        fullName: `${user.first_name} ${user.last_name ? user.last_name : ''}`,
        gender: user.gender,
        profile_picture:
          user.profile_picture.length > 0
            ? user.profile_picture.find(
                (profile_picture) => profile_picture.is_active === true,
              )
            : null,
        age: calculateAge(user.dob),
      };

      const instagramTotalFollowers: number = 0;
      const youtubeTotalFollowers: number = 0;
      const platformData = await Promise.all(
        instagram.map(async (IG) => {
          const profile30DayInsight =
            await this.influencerService.findInstagramDaysInsights(IG.id);
          const IndividualInsight = {
            engagement: [],
            reach: [],
            impressions: [],
            follower_count: [],
            profile_views: [],
          };
          profile30DayInsight.forEach((insight) => {
            IndividualInsight.engagement.push(insight.engagement_rate);
            IndividualInsight.follower_count.push(insight.follower_count);
          });
          const engagement_rate_growth = IndividualInsight.engagement.length;
          const totalEngagement = IndividualInsight.engagement.reduce(
            (acc, curr) => {
              return parseInt(acc) + curr;
            },
          );
          const totalFollowers = IndividualInsight.follower_count.reduce(
            (acc, curr) => {
              return acc + curr;
            },
          );
          const growthEngagement = totalEngagement / engagement_rate_growth;

          const growthPercentageFollowers = +(
            (totalFollowers / IG.followers) *
            100
          ).toFixed(2);

          const followersGrowthData = [
            {
              name: 'followers',
              value: `${IG.followers}`,
              growthPercentage: `${growthPercentageFollowers}`,
              progressTag: `${
                growthPercentageFollowers > 2
                  ? 'excellent'
                  : growthPercentageFollowers <= 2 &&
                    growthPercentageFollowers > 0
                  ? 'Good'
                  : growthPercentageFollowers < 0
                  ? 'poor'
                  : ''
              }`,
            },
            {
              name: 'engagement',
              value: `${IG.engagement_rate}`,
              growthPercentage: `${IG.engagement_growth - growthEngagement}`,
              progressTag: `${
                IG.engagement_growth - growthEngagement
                  ? 'excellent'
                  : growthPercentageFollowers <= 1.5 &&
                    growthPercentageFollowers > 0
                  ? 'Good'
                  : growthPercentageFollowers < 0
                  ? 'poor'
                  : ''
              }`,
            },
            {
              name: 'following',
              value: `${IG.following}`,
              growthPercentage: ``,
              progressTag: '',
            },
            {
              name: 'post frequency',
              value: '12',
              growthPercentage: '',
              progressTag: '',
            },
          ];
          const instagramBasicDetails = {
            id: IG.id,
            platform: 'instagram',
            platformUser_name: IG.instagram_name,
            biography: IG.biography,
            profile_picture_url: IG.profile_picture_url,
            username: IG.username,
            redirectUrl: `https://www.instagram.com/${IG.username}/`,
          };
          return {
            overview: {
              profile: instagramBasicDetails,
              followsGrowth: followersGrowthData,
            },
          };
        }),
      );
      res.status(200).send({
        profile,
        influencer: restInfluencerProfile,
        platformData,
      });
    } catch (error) {
      res.status(200).send(error);
    }
  }

  @Get('/influencer/contact/:id')
  async findInfluencerContactDetails(
    @Req() req: Request,
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    try {
      const influenceContactDetails =
        await this.influencerService.findInfluencerContactDetails(id);
      res.status(200).send(influenceContactDetails);
    } catch (error) {
      res.status(500).send({ message: 'internal server error' });
    }
  }

  @Patch('/save-influencer/:id')
  async saveInfluencerForFavorites(
    @Req() req: Request,
    @Res() res: Response,
    @Body() savedListDto: { remove: boolean },
    @Param('id', ParseIntPipe) id: number,
  ) {
    const user_id = req['id'];
    if (!user_id || !id)
      throw new HttpException(
        'registered user not found ',
        HttpStatus.BAD_REQUEST,
      );
    const marketer = await this.marketerService.findMarketerByUserId(user_id);
    if (marketer && marketer.user.role === Roles.Marketer) {
      const influencer = await this.influencerService.findInfluencerByUserId(
        id,
      );
      if (!influencer) {
        throw new HttpException('Influencer Not Found', HttpStatus.BAD_REQUEST);
      }
      const data = await this.marketerService.saveInfluencerToFavorites(
        marketer,
        influencer,
        savedListDto.remove,
      );
      res.status(data.statusCode).send({ message: data.message });
    } else {
      throw new HttpException(
        'registered user not found ',
        HttpStatus.BAD_REQUEST,
      );
    }
    try {
    } catch (error) {
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }

  @Get('saved-influencer')
  @UseGuards(MarketerGuard)
  async getAllMarketerSavedInfluencer(
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const user_id = req['id'];
    if (!user_id)
      throw new HttpException(
        'registered user not found ',
        HttpStatus.BAD_REQUEST,
      );

    const marketer = await this.marketerService.findMarketerByUserId(user_id);
    if (marketer && marketer.user.role === Roles.Marketer) {
      const savedInfluencers =
        await this.marketerService.getMarketerAllSavedInfluencer(marketer.id);
      if (!savedInfluencers) {
        res.status(404).send({
          data: 'Saved influencer not-found',
        });
      } else {
        res.status(200).send({
          data: removeTimestampWithoutNull(savedInfluencers.influencers),
        });
      }
    } else {
      res.status(400).send({ data: 'not find' });
    }
  }

  @Get('campaign-agreement')
  @UseGuards(MarketerGuard)
  async getCampaignAgreement(@Res() res: Response, @Req() req: Request) {
    try {
      const user_id = req['id'];
      // const
    } catch (error: any) {}
  }
}
