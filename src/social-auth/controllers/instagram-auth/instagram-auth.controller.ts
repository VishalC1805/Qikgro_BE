import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Inject,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { SuperfaceClient } from '@superfaceai/one-sdk';
import axios from 'axios';
import { Response, Request } from 'express';
import { InstagramAuthService } from 'src/social-auth/services/instagram-auth/instagram-auth.service';
import { createInfluencerInstagramProfileDto } from 'src/social-auth/dtos/createInfluencerProfileData.dto';
import { InstagramMethodsService } from 'src/social-auth/services/instagram_methods/instagram_methods.service';
import {
  TimestampOneMonth,
  findDifferenceInDays,
} from 'src/utils/helpers/timeStamp.utils';
import { error } from 'console';
const querystring = require('querystring');

@Controller('api/instagram-basic-auth')
export class InstagramAuthController {
  constructor(
    @Inject('INSTAGRAM_AUTH_SERVICES')
    private readonly instagramAuthServices: InstagramAuthService,

    @Inject('INSTAGRAM_METHOD_SERVICES')
    private readonly instagramMethodServices: InstagramMethodsService,
  ) {}

  @Get('/v1/add-instagram/auth')
  async getYourInstagramFacebookAuthUri(@Res() res: Response) {
    const authUrl = `https://api.instagram.com/oauth/authorize?client_id=${process.env.INSTAGRAM_APP_ID}&redirect_uri=${process.env.INSTAGRAM_REDIRECT_URI}&scope=user_profile,user_media&response_type=code`;
    res.redirect(authUrl);
  }

  @Post(`/v1/instagram-auth/authorization_code`)
  async getTokenFromAuthCode(
    @Req() req: Request,
    @Res() res: Response,
    @Body() query: { code: string },
  ) {
    if (!query) {
      throw new HttpException(
        'Error Obtaining the Token',
        HttpStatus.FORBIDDEN,
      );
    }

    const user_id = req['id'];
    const { code } = query;

    try {
      const tokenGenerateURI = `https://api.instagram.com/oauth/access_token`;
      const tokenResponse = await axios.post(
        tokenGenerateURI,
        querystring.stringify({
          client_id: process.env.INSTAGRAM_APP_ID,
          client_secret: process.env.INSTAGRAM_APP_SECRET,
          grant_type: 'authorization_code',
          redirect_uri: process.env.INSTAGRAM_REDIRECT_URI,
          code: code,
        }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
      );
      res.send(tokenResponse);
    } catch (error) {
      let status = error.status || 500;
      let message = error.message || 'Internal server error';
      res.status(status).send(message);
    }
  }

  @Get('facebook')
  @UseGuards(AuthGuard('facebook'))
  async facebookLogin(): Promise<void> {
    console.log('Initiating Facebook authentication...');
  }

  @Get('facebook/callbacks')
  @UseGuards(AuthGuard('facebook'))
  async facebookCallback(@Req() req, @Res() res): Promise<void> {
    const user_id = req['id'];

    if (!user_id) {
      throw new HttpException(
        'Please login As Influencer',
        HttpStatus.BAD_REQUEST,
      );
    }
    const influencer = await this.instagramAuthServices.findInfluencerByUserId(
      user_id,
    );
    try {
      const sdk = new SuperfaceClient();
      const accessToken = req.user.accessToken;
      const sdkProfile = await sdk.getProfile(
        'social-media/publishing-profiles@1.0.1',
      );
      const result = await sdkProfile
        .getUseCase('GetProfilesForPublishing')
        .perform(
          {},
          {
            provider: 'instagram',
            parameters: {
              accessToken,
            },
          },
        );
      const { id, displayName } = req.user.profile;

      const resultData = result.unwrap() as { profiles: any[] };

      if (resultData.profiles && resultData.profiles.length > 0) {
        const profiles = resultData.profiles;

        const instagramProfiles = profiles.map((profile) => ({
          instagram_id: profile.id,
        }));
        const instagram_profile = instagramProfiles[0];
        const userAuth: {
          access_token: string;
          profile_id: string;
          display_name: string;
        } = {
          access_token: accessToken,
          profile_id: id,
          display_name: displayName,
        };

        const authExists =
          await this.instagramAuthServices.findExistAuthProfile(
            influencer.id,
            userAuth.profile_id,
          );

        if (!authExists) {
          const savedAuthData =
            await this.instagramAuthServices.createAuthDataForInstagram(
              userAuth,
              influencer,
            );

          const InstagramProfile = await this.fetchInstagramProfileData(
            instagram_profile.instagram_id,
            accessToken,
          );

          const savedInstagramBasicProfileData =
            await this.instagramAuthServices.saveInstagramProfile(
              InstagramProfile,
              influencer,
              savedAuthData,
            );

          await this.instagramAuthServices.saveBasicIdIntoAuthData(
            savedAuthData.id,
            savedInstagramBasicProfileData,
          );
          res.status(201).send({
            message: 'created',
            data: savedInstagramBasicProfileData,
          });

          // const [userProfileDemography] = await Promise.all([
          //   this.fetchIgDemographyInsight(
          //     savedInstagramBasicProfileData.instagram_user_id,
          //     savedAuthData.access_token,
          //   ),
          // ]);
          // await this.instagramAuthServices.saveInstagramDemographyData(
          //   userProfileDemography,
          //   savedInstagramBasicProfileData,
          // );

          await this.fetchLatestMedia(
            savedInstagramBasicProfileData.instagram_user_id,
            savedAuthData.access_token,
          );

          await this.fetchProfileInsight(
            savedInstagramBasicProfileData.instagram_user_id,
            savedAuthData.access_token,
          );
        } else if (authExists) {
          await this.instagramAuthServices.updateAuthDataForInstagram(
            accessToken,
            displayName,
            authExists.id,
          );

          const InstagramProfile = await this.fetchInstagramProfileData(
            instagram_profile.instagram_id,
            accessToken,
          );

          const updatedInstagramProfile =
            await this.instagramAuthServices.updateInstagramProfile(
              InstagramProfile,
              authExists.id,
            );

          res.status(200).send({
            message: 'Instagram data Updated',
            data: updatedInstagramProfile,
          });
        }
      } else {
        res.status(404).send({
          message: 'Instagram OR Facebook page not found to link account',
        });
      }
    } catch (error) {
      console.log(error);
    }
  }

  async fetchInstagramProfileData(user_id: string, access_token: string) {
    try {
      const baseUrlGetProfileDetails = `https://graph.facebook.com/v19.0/`;
      const instagramProfileFields = `biography,id,ig_id,follows_count,followers_count,media_count,profile_picture_url,name,username,website`;

      const userDetails = await axios.get(
        `${baseUrlGetProfileDetails}${user_id}?fields=${instagramProfileFields}&access_token=${access_token}`,
      );
      const {
        biography = null,
        id = null,
        ig_id = null,
        follows_count = null,
        followers_count = null,
        media_count = null,
        profile_picture_url = null,
        name = null,
        username = null,
        website = null,
      } = userDetails.data;

      const data: createInfluencerInstagramProfileDto = {
        biography,
        instagram_user_id: id,
        ig_id: ig_id.toString(),
        followers: followers_count,
        following: follows_count,
        media_count,
        profile_picture_url,
        instagram_name: name,
        username,
        website,
      };
      return data;
    } catch (error) {
      console.log('error:', error);
    }
  }

  @Get('fetch-ig-stories')
  async fetchIgStoriesInsight(@Req() req: Request, @Res() res: Response) {
    try {
      const ig_story_id = '17981422541639429';
      const access_token = `EAAYGzxtfspIBO9pywzLvZBfjbCZBkkZBrdojlX6UX5sJvCsca9ZC0tAAuZCytrhj8l6P8DxtnfhliI8t8Pu730Gb8nnHVKH2KIrdZApZAa5DMMdMYRSlJHhWZChzeHLw5zzNC81MYD3byI7Delmt4xRqIjqxLvdCwYET3zOavDLtomeCESMA0lnOysY48GPJzzLqGdBjiPV1xg0KIZCGUAWXs7Xpmi4SB3RlbANV3hMcxaaZByyODBjnShBGPUtCFNyUbAMZCv6A0ZBOswZDZD`;
      const metrics = `reach,shares,total_interactions,replies,impressions,profile_visits,follows,profile_activity`;
      const baseUrlForFindInsights = `https://graph.facebook.com/${process.env.INSTAGRAM_API_Version}/${ig_story_id}/insights?metric=${metrics}&access_token=${access_token}`;
      const storyData = await axios.get(baseUrlForFindInsights);
      const newData = storyData.data.data.map((item) => ({
        name: item.name,
        value: item.values[0].value,
      }));
      res.status(200).send({
        message: `Story with id ${ig_story_id} data successfully fetched`,
        data: {
          newData,
        },
      });
    } catch (error) {
      let status = error.response.status || 500;
      let message = error.response.data || 'Internal server error';
      res.status(status).send({
        error: message,
      });
    }
  }

  async fetchMediaData(access_token: string, media_id: string) {
    try {
      const baseUrlGetMediaDetails = `https://graph.facebook.com/v19.0/${media_id}`;
      const params = {
        fields:
          'id,caption,comments_count,ig_id,is_comment_enabled,is_shared_to_feed,like_count,media_product_type,media_type,media_url,owner,permalink,thumbnail_url,timestamp,username',
        access_token,
      };
      const response = await axios.get(baseUrlGetMediaDetails, { params });
      return response.data;
    } catch (error) {
      return error;
    }
  }

  /**
   * fetchLatestMedia
   *  it fetch 2 time graph api and
   *  - First fetch all media data id from userID
   *  - second it fetch 5 data from ids
   * @param req
   * @param res
   */

  async fetchLatestMedia(user_id: string, access_token: string) {
    try {
      const baseUrlGetUserMediaDetails = `https://graph.facebook.com/v19.0/${user_id}/media`;
      const params = {
        access_token,
      };
      const mediaDetails = await axios.get(baseUrlGetUserMediaDetails, {
        params,
      });
      const mediaData = [];
      let mediaCount = 0;
      for (let i = 0; i < mediaDetails.data.data.length; i++) {
        const data = await this.fetchMediaData(
          process.env.IG_ACCESS_TOKEN,
          mediaDetails.data.data[i].id,
        );
        const oneMonthOldTimestamp = findDifferenceInDays(30, data.timestamp);

        if (oneMonthOldTimestamp || mediaCount < 10) {
          mediaData.push(data);
          mediaCount++;
        } else {
          break;
        }
      }
      if (mediaData.length <= 0) {
        return 'no data found';
      }
      await this.saveIgMediaData(mediaData);
      return 'Post SuccessFully Fetched';
    } catch (error) {
      return 'Cannot Find Posts';
    }
  }

  /**
   * saveIgMediaData
   * Save or update media data on mysql
   * @param data
   * @returns
   */
  async saveIgMediaData(data) {
    try {
      const instagramBasicId = 1;
      for (let i = 0; i < data.length; i++) {
        await this.instagramMethodServices.upsertIgPostMedia(
          data[i],
          instagramBasicId,
        );
      }
      return 'Profile Data updated';
    } catch (error) {
      console.log('error:', error);
    }
  }

  /**
   * fetchInfluencerDemographyData
   * @param user_id
   * @param access_token
   * @param breakDown
   * @returns
   */
  async fetchInfluencerDemographyData(
    user_id: string,
    access_token: string,
    breakDown: string,
  ) {
    const baseUrlGetDemographyDetails = `https://graph.facebook.com/v19.0/`;
    const instagramDemographyInsights = `/insights?metric=follower_demographics&period=lifetime&breakdown=${breakDown}&metric_type=total_value`;

    const locationDemography = await axios.get(
      `${baseUrlGetDemographyDetails}${user_id}${instagramDemographyInsights}&access_token=${access_token}`,
    );

    return locationDemography.data.data[0];
  }

  /**
   * fetchIgDemographyInsight
   * fetch age,gender and location demography
   * @param ig_user_id
   * @param access_token
   * @returns
   */
  async fetchIgDemographyInsight(ig_user_id: string, access_token: string) {
    try {
      const demographyArray = ['city', 'country', 'age,gender'];
      const demographyData = [];
      await Promise.all(
        demographyArray.map(async (demographyType) => {
          const data = await this.fetchInfluencerDemographyData(
            ig_user_id,
            access_token,
            demographyType,
          );
          demographyData.push({ [demographyType]: data });
        }),
      );
      if (Array.isArray(demographyData) && demographyData.length > 0) {
        const newData = {
          data: demographyData.reduce((acc, curr) => {
            const [key, value] = Object.entries(curr)[0];
            acc[key] = value;
            return acc;
          }, {}),
        };
        const {
          ageAndGenderDemographies,
          cityDemography,
          countryDemography,
          sumOfAudience,
        } = await this.locationBreakdownObject(newData.data);
        return {
          ageAndGenderDemographies,
          cityDemography,
          countryDemography,
          sumOfAudience,
        };
      }
      return [];
    } catch (error) {
      console.log(error.response.data);
      return 'error';
    }
  }

  /**
   * locationBreakdownObject
   * @param obj
   * @returns
   */
  async locationBreakdownObject(obj) {
    const { city, country, 'age,gender': ageAndGender } = obj;
    const cityDemography = [];
    const ageAndGenderDemography = [];
    let totalMale = 0;
    let totalFemale = 0;
    let totalOther = 0;
    const countryDemography = [];
    const ageAndGenderDemographyArrayData =
      ageAndGender.total_value.breakdowns[0];
    city.total_value.breakdowns.forEach((breakdown) => {
      breakdown.results.forEach((result) => {
        const [city, state] = result.dimension_values[0].split(', ');
        cityDemography.push({ city, state, value: result.value });
      });
    });
    ageAndGenderDemographyArrayData.results.map((result) => {
      const [age] = result.dimension_values[0].split(',');
      const [gender] = result.dimension_values[1].split(',');
      if (gender === 'F') {
        ageAndGenderDemography.push({ [`female_${age}`]: result.value });
        totalFemale = totalFemale + result.value;
      } else if (gender === 'M') {
        ageAndGenderDemography.push({
          [`male_${age}`]: result.value,
        });
        totalMale = totalMale + result.value;
      } else if (gender === 'U') {
        ageAndGenderDemography.push({
          [`other_${age}`]: result.value,
        });
        totalOther = totalOther + result.value;
      }
    });

    const ageAndGenderDemographies = Object.assign(
      {},
      ...ageAndGenderDemography,
    );

    country.total_value.breakdowns.forEach((breakdown) => {
      breakdown.results.forEach((result) => {
        const country = result.dimension_values[0];
        countryDemography.push({ country, value: result.value });
      });
    });
    const sumOfAudience = { totalFemale, totalMale, totalOther };
    return {
      ageAndGenderDemographies,
      cityDemography,
      countryDemography,
      sumOfAudience,
    };
  }

  @Get('fetch-demo')
  async dy(@Req() req: Request, @Res() res: Response) {
    try {
      const access_token = process.env.IG_ACCESS_TOKEN;
      const userID = '17841451470707701';
      const response = await this.findEngageMentRateMonthly(
        userID,
        access_token,
      );
      res.status(200).send({ data: response });
    } catch (error) {
      res.status(400).send(error.response.data);
    }
  }

  async findEngageMentRateMonthly(user_id: string, access_token: string) {
    const { sinceTimestamp, untilTimestamp } = TimestampOneMonth();
    const baseUrlForFindEngagementInsights = `https://graph.facebook.com/v19.0/`;
    const instagramEngagementInsightsMetric = `/insights?metric=likes,comments,shares,saves&metric_type=total_value&period=day&since=${sinceTimestamp}&until=${untilTimestamp}`;
    try {
      const profileTimelineInsight = await axios.get(
        `${baseUrlForFindEngagementInsights}${user_id}${instagramEngagementInsightsMetric}&access_token=${access_token}`,
      );
      return profileTimelineInsight.data.data;
    } catch (error) {
      console.log(error);
      return error.response.data;
    }
  }

  async fetchProfileInsight(user_id: string, access_token: string) {
    const { sinceTimestamp, untilTimestamp } = TimestampOneMonth();
    const baseUrlGetTimelineInsight = `https://graph.facebook.com/v19.0/`;
    const instagramTimelineInsightsMetric = `/insights?metric=impressions,reach,follower_count,profile_views&period=day&since=${sinceTimestamp}&until=${untilTimestamp}`;
    try {
      const profileTimelineInsight = await axios.get(
        `${baseUrlGetTimelineInsight}${user_id}${instagramTimelineInsightsMetric}&access_token=${access_token}`,
      );
      const newData = [];
      const profile = profileTimelineInsight.data.data;
      if (profile) {
        profile.forEach((metric) => {
          metric.values.forEach((value, index) => {
            if (!newData[index]) {
              newData[index] = {
                endTime: value.end_time,
              };
            }
            newData[index][metric.name] = value.value;
          });
        });
        await this.instagramAuthServices.createInstagramProfileInsights(
          newData,
          user_id,
        );
        return true;
      } else {
        console.log('profile data is not available');
        return false;
      }
    } catch (error) {
      console.log(error);
      return error.response.data;
    }
  }

  // async saveProfileInsights(user_id: string, access_token: string) {
  //   try {
  //     const ProfileInsights = await this.fetchProfileInsight(
  //       user_id,
  //       access_token,
  //     );
  //     if (ProfileInsights !== null) {
  //       const
  //     }
  //   } catch (error) {}
  // }
  // @Get('fetch-ig-post')
  // async fetchIgPostInsight(@Req() req: Request, @Res() res: Response) {
  //   try {
  //     const ig_post_id = '18000236849226173';
  //     const baseUrlForFindInsights = `https://graph.facebook.com/${process.env.INSTAGRAM_API_Version}/${ig_post_id}/insights`;
  //     const params = {
  //       access_token: process.env.ACCESS_TOKEN,
  //       metric: `impressions,reach,saved,video_views,comments,follows,likes,profile_visits,shares,total_interactions,profile_activity`,
  //     };
  //     const response = await axios.get(baseUrlForFindInsights, { params });
  //     const newData = response.data.data.map((item) => ({
  //       name: item.name,
  //       value: item.values[0].value,
  //     }));
  //     res.status(200).send({
  //       message: `Post with id ${ig_post_id} data successfully fetched`,
  //       data: { newData },
  //     });
  //   } catch (error) {
  //     console.log(error.response.data);
  //   }
  //
}
