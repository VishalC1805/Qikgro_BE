import {
  Controller,
  Post,
  Get,
  Inject,
  Req,
  Res,
  Body,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { GoogleAuthService } from 'src/google-auth/services/google-auth/google-auth.service';
import { Response, Request } from 'express';
import axios, { AxiosResponse } from 'axios';
import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';
import { Youtube_channel_details } from 'src/typeorm/platforms/youtube/youtube_channels.entity';

interface AnalyticsRow {
  dimensions: string[]; // Adjust this based on the actual structure
  metrics: {
    values: number[]; // Adjust this based on the actual structure
  }[];
}

interface channelDataForCreateInterFace {
  channel_id: string;
  channel_name: string;
  channel_description: string;
  channel_publish: string;
  user_name: string;
  channel_profile_url: string;
  total_views: string;
  subscriber_count: string;
  videos_uploaded: string;
}

@Controller('api/google-auth')
export class GoogleAuthController {
  constructor(
    @Inject('GOOGLE_AUTH_SERVICE')
    private readonly googleAuthService: GoogleAuthService,
  ) {}

  @Get('/add-youtube/auth')
  async getYoutubeGoogleAuthUri(@Res() res: Response) {
    const authUrl = `https://accounts.google.com/o/oauth2/auth?response_type=code&scope=https://www.googleapis.com/auth/youtube.readonly&client_id=${process.env.YOUTUBE_CLIENT_ID}&redirect_uri=${process.env.YOUTUBE_REDIRECT_URI}&access_type=offline`;
    res.redirect(authUrl);
  }

  @Post('/youtube-auth/authorization_code')
  async getTokenFromAuthCode(
    @Req() req: Request,
    @Body() query: { code: string; scope: string },
    @Res() res: Response,
  ) {
    if (!query) {
      throw new HttpException(
        'Error Obtaining the Token',
        HttpStatus.FORBIDDEN,
      );
    }
    const user_id = req['id'];
    const influencer = await this.googleAuthService.findInfluencerByUserId(
      user_id,
    );
    const { code } = query;
    try {
      const tokenResponse = await axios.post(
        'https://accounts.google.com/o/oauth2/token',
        null,
        {
          params: {
            code,
            client_id: process.env.YOUTUBE_CLIENT_ID,
            client_secret: process.env.YOUTUBE_CLIENT_SECRET,
            redirect_uri: process.env.YOUTUBE_REDIRECT_URI,
            grant_type: 'authorization_code',
          },
        },
      );

      //get basic channels Data
      const { access_token } = tokenResponse.data;
      const BaseUrlForDataFromYoutubeWithTokenURL =
        'https://www.googleapis.com/youtube/v3/channels';

      const params = {
        part: 'snippet, statistics',
        mine: true,
      };

      const headers = {
        Authorization: `Bearer ${access_token}`,
      };

      const channelData = await axios.get(
        BaseUrlForDataFromYoutubeWithTokenURL,
        {
          headers: headers,
          params: params,
        },
      );
      const { snippet, statistics, id } = channelData.data.items[0];

      const channelDataForCreate: channelDataForCreateInterFace = {
        channel_id: id,
        channel_name: snippet.title, 
        channel_description: snippet.description,
        channel_publish: snippet.publishedAt,
        user_name: snippet.customUrl,
        channel_profile_url: snippet.thumbnails.medium.url,
        total_views: statistics.viewCount,
        subscriber_count: statistics.subscriberCount,
        videos_uploaded: statistics.videoCount,
      };
      // const { total_views, subscriber_count } = channelDataForCreate;
      // const viewCount = parseInt(total_views, 10);
      // const subscriberCount = parseInt(subscriber_count, 10);
      // const engagementRate = viewCount / subscriberCount;

      const channel =
        await this.googleAuthService.getChannelDetailsByChannelNameAndChannelId(
          channelDataForCreate.channel_id,
          channelDataForCreate.user_name,
        );

      if (tokenResponse.data && !tokenResponse.data.refresh_token) {
        if (channel && influencer.id === channel.influencer.id) {
          // only add  all data but don't update refresh token
          await this.googleAuthService.updateAccessToken(
            channel.youtube_auth_data.id,
            tokenResponse.data,
          );
        }
      } else if (tokenResponse.data && tokenResponse.data.refresh_token) {
        if (channel && influencer.id === channel.influencer.id) {
          // update all row data with new data and do status of is_active to true
          await this.googleAuthService.updateYoutubeAuthData(
            channel.youtube_auth_data.id,
            tokenResponse.data,
          );
          await this.googleAuthService.updateChannelData(
            channel.id,
            channelDataForCreate,
          );
        } else if (channel && influencer.id !== channel.influencer.id) {
          // throw new error with that channel is Link with other account
          throw new HttpException(
            'This Youtube account link with another account so you do not link with your account',
            HttpStatus.CONFLICT,
          );

          // in future we say that if account is link with another account you can change to yours
        } else {
          // create new row and save data

          const AuthData = await this.googleAuthService.createYoutubeAuthData(
            tokenResponse.data,
            influencer,
          );

          const channelDetails =
            await this.googleAuthService.createChannelDetails(
              channelDataForCreate,
              influencer,
              AuthData,
            );
          const channelDemography = await this.getChannelDemography(
            access_token,
          );

          // await this.googleAuthService.storeChannelDemoGraphy(
          //   channelDemography,
          //   channelDetails.channel_id,
          //   channelDetails,
          // );
        }
      }

      // send response

      res.send(`Youtube Auth Done!!`).status(201);
    } catch (error) {
      let status = error.status || 500;
      let message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Post('/demography')
  async testDemography(@Res() res: Response, @Req() req: Request) {
    try {
      const access_token =
        'ya29.a0AfB_byBuIfKLr2FTcgmtHwFwjsoOFcyWsyZUjQkaQVKL-uOEfGKnKEu1-4HVQJv0kEzma6fT07aNb6WgsgkmV3Q4qtSm4ByjGul3AnK9z4bNRz1f3FVquf6X1R6-lAmp631BATUISnz30Hj7SPXzCp8PqRTw3EFdRN1paCgYKAeESARESFQHGX2MiDM0vFRVdo2FaYLJoTvGVaw0171';
      const channelDemography = await this.getChannelDemography(access_token);
      const channel_details =
        await this.googleAuthService.getChannelsDetailsById(1);
      const data = await this.googleAuthService.storeChannelDemoGraphy(
        channelDemography,
        channel_details.channel_id,
        channel_details,
      );

      res.send({ channelDemography }).status(201);
    } catch (error) {
      let status = error.status || 500;
      let message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Get('/channel-profile')
  async getLastMonthYoutubeData(@Res() res: Response, @Req() req: Request) {
    try {
      const user_id = req['id'];
      if (!user_id)
        throw new HttpException(
          'user UNAUTHORIZED to get this route',
          HttpStatus.UNAUTHORIZED,
        );
      const Influencer = await this.googleAuthService.findInfluencerByUserId(
        user_id,
      );

      const youtubeChannelData =
        await this.googleAuthService.findChannelsDataByInfluencerId(
          Influencer.id,
        );

      const BaseUrlForVideosGetFromYoutube = `https://www.googleapis.com/youtube/v3/search`;

      const videoListParams = {
        part: 'snippet',
        channelId: youtubeChannelData.channel_id,
        order: 'date',
        maxResults: '10',
        key: process.env.YOUTUBE_KEY,
      };
      const videoListHeaders = {
        Referer: 'http://localhost:3000',
      };

      const channelVideoData: AxiosResponse<any> = await axios.get(
        BaseUrlForVideosGetFromYoutube,
        { headers: videoListHeaders, params: videoListParams },
      );
      const VideoIds = channelVideoData.data.items.map(
        (item) => item.id.videoId,
      );

      const videoData = await this.getVideosDataToYoutubeApi(VideoIds);

      await this.googleAuthService.StoreYoutubeVideosList(
        videoData,
        youtubeChannelData,
      );

      res.status(201).send({ message: 'videos data created' });
    } catch (error) {
      let status = error.status || 500;
      let message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  async getVideosDataToYoutubeApi(videoIds: string[]) {
    const BaseUriGetVideosData = `https://www.googleapis.com/youtube/v3/videos`;
    const videoIdsString = videoIds.join(',');
    const videoListParams = {
      part: 'snippet, statistics',
      id: videoIdsString,
      key: process.env.YOUTUBE_KEY,
    };
    const videoListHeaders = {
      Referer: 'http://localhost:3000',
    };

    const channelVideoData: AxiosResponse<any> = await axios.get(
      BaseUriGetVideosData,
      { headers: videoListHeaders, params: videoListParams },
    );

    const videosData = channelVideoData.data.items.map((item) => ({
      video_id: item.id,
      publish_date: item.snippet.publishedAt,
      youtube_channel_id: item.snippet.channelId,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnails: item.snippet.thumbnails?.high?.url || null,
      tags: Array.isArray(item.snippet.tags)
        ? item.snippet.tags.join(',')
        : null,
      category_id: item.snippet.categoryId,
      default_language: item.snippet.defaultLanguage,
      default_audio_language: item.snippet.defaultAudioLanguage,
      views: item.statistics.viewCount,
      likes: item.statistics.likeCount,
      favorite_count: item.statistics.favoriteCount,
      comment_count: item.statistics.commentCount,
    }));

    return videosData;
  }

  async getChannelDemography(access_token: string) {
    try {
      const endDate = this.formatDate(new Date());
      const startDate = this.formatDate(
        new Date(new Date().getTime() - 365 * 24 * 60 * 60 * 1000),
      );
      const baseUrlForChannelDemography = `https://youtubeanalytics.googleapis.com/v2/reports`;

      const headers = {
        Authorization: `Bearer ${access_token}`,
        Referer: 'http://localhost:3000',
      };
      const params = {
        metrics: 'views',
        dimensions: 'city,country',
        endDate: endDate,
        ids: `channel==MINE`,

        startDate: startDate,
        key: process.env.YOUTUBE_KEY,
        sort: '-views',
        filters: 'country==IN',
        maxResults: 5,
      };

      const params2 = {
        dimensions: 'ageGroup,gender',
        endDate: endDate,
        ids: `channel==MINE`,
        metrics: 'viewerPercentage',
        startDate: startDate,
        key: process.env.YOUTUBE_KEY,
      };

      const channelDemography = await axios.get(baseUrlForChannelDemography, {
        params: params,
        headers: headers,
      });
      const channelAudienceDemography = await axios.get(
        baseUrlForChannelDemography,
        {
          params: params2,
          headers: headers,
        },
      );

      return {
        channelGeoLocationData: channelDemography.data,
        channelAudienceDemographyData: channelAudienceDemography.data,
      };
    } catch (error) {
      return error;
    }
  }

  @Get('/auth')
  async getAuthData(@Res() res: Response) {
    const data = await this.googleAuthService.getAuth();
    if (data) {
      res.status(200).send({ data });
    } else throw new HttpException('data not found', HttpStatus.NOT_FOUND);
  }

  // @Get('/channel')
  async getChannelData(@Res() res: Response) {
    try {
      const token =
        'ya29.a0AfB_byBRvtqm0qjieZuemsGj9sLuvdn8A0-5js2hBG_clbnO5pqH2fRMq3mGn-M3_qpKV1_XU8yEut9ImpNTl-rStlcTTpu_eA4HvCv_YAl8kC2Nqtk4zZCP0el31hxV_Z6XfbWE1KTdYRsIUPPb7PsQhQdKCKUM_-4qaCgYKATsSARESFQHGX2Mia95gq3_BbuP-rloFNjz75g0171';
      const data = await this.googleAuthService.gettingChannelDataFromYoutube(
        token,
      );
      res.status(200).send(data);
    } catch (error) {
      res.send(error).status(error.status);
    }
  }
  @Get('/video')
  async getVideosData(@Res() res: Response) {
    const data = await this.googleAuthService.getVideos();
    if (data) {
      res.status(200).send({ data });
    } else throw new HttpException('data not found', HttpStatus.NOT_FOUND);
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
