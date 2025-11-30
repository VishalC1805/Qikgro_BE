import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Youtube_auth } from 'src/typeorm/platforms/youtube/youtube_auth.entity';
import {
  CreateYoutubeAuthDto,
  UpdateAccessTokenDto,
} from 'src/google-auth/dtos/youtubeAuth/createYoutubeAuth.dto';
import { Repository } from 'typeorm';
import { Youtube_channel_details } from 'src/typeorm/platforms/youtube/youtube_channels.entity';
import { User } from 'src/typeorm/user.entity';
import axios, { AxiosResponse } from 'axios';
import { CreateYoutubeChannelDetailsDto } from 'src/google-auth/dtos/youtubeChannel/createYoutubeChannelDetails.dto';
import { Influencer } from 'src/typeorm/influencer/influencer.entity';
import { Youtube_video } from 'src/typeorm/platforms/youtube/youtube_videos.entity';
import { createVideoDataDto } from 'src/google-auth/dtos/youtubeVideos/createYoutubeVideos.dto';
import { YoutubeChannelGeographyDemography } from 'src/typeorm/platforms/youtube/youtubeChannelGeoDemography.entity';
import { YoutubeChannelDemography } from 'src/typeorm/platforms/youtube/youtubeChannelsDeography.entity';

@Injectable()
export class GoogleAuthService {
  constructor(
    @InjectRepository(Youtube_auth)
    private readonly youtubeAuthRepository: Repository<Youtube_auth>,
    @InjectRepository(Youtube_channel_details)
    private readonly youtubeChannelRepository: Repository<Youtube_channel_details>,
    @InjectRepository(Influencer)
    private readonly influencerRepository: Repository<Influencer>,
    @InjectRepository(Youtube_video)
    private readonly youtubeVideoRepository: Repository<Youtube_video>,

    @InjectRepository(YoutubeChannelGeographyDemography)
    private readonly youtubeChannelGeographyDemographyRepository: Repository<YoutubeChannelGeographyDemography>,

    @InjectRepository(YoutubeChannelDemography)
    private readonly youtubeChannelDemographyRepository: Repository<YoutubeChannelDemography>,
  ) {}

  async createYoutubeAuthData(
    createYoutubeAuthDto: CreateYoutubeAuthDto,
    influencer: Influencer,
  ) {
    const authWithUser = this.youtubeAuthRepository.create({
      ...createYoutubeAuthDto,
      influencer,
    });

    return await this.youtubeAuthRepository.save(authWithUser);
  }

  /**
   * findInfluencerByUserId
   * for Find user Influencer data
   * @param id
   * @returns
   */
  async findInfluencerByUserId(id: number) {
    return await this.influencerRepository.findOne({ where: { user: { id } } });
  }

  /**
   * getChannelsDetailsById
   * get the channel id with channel id
   * @param channelId
   * @returns
   */
  async getChannelsDetailsById(channelId: number) {
    return await this.youtubeChannelRepository.findOne({
      where: { id: channelId },
    });
  }

  /**
   * getChannelDetailsByChannelNameAndChannelId
   * find channel data with youtube channel_id and channel_name
   * @param channel_id
   * @param user_name
   * @returns
   */
  async getChannelDetailsByChannelNameAndChannelId(
    channel_id: string,
    user_name: string,
  ) {
    return await this.youtubeChannelRepository.findOne({
      where: { channel_id, user_name },
      relations: ['influencer', 'youtube_auth_data'],
    });
  }
  /**
   * getAuth
   * get all data form tables
   * @returns
   */
  async getAuth() {
    return await this.youtubeAuthRepository.find({});
  }

  /**
   * gettingChannelDataFromYoutube
   * get all channel data with youtube with access token
   * @param access_token
   * @returns
   */
  async gettingChannelDataFromYoutube(access_token: string) {
    const DataFromYoutubeWithTokenURL =
      'https://www.googleapis.com/youtube/v3/channels';

    const params = {
      part: 'snippet,statistics',
      mine: true,
    };

    const headers = {
      Authorization: `Bearer ${access_token}`,
    };
    const channelData = await axios.get(DataFromYoutubeWithTokenURL, {
      headers: headers,
      params: params,
    });

    return channelData.data;
  }

  async createChannelDetails(
    youtube_channels: CreateYoutubeChannelDetailsDto,
    influencer_id: Influencer,
    auth_id: Youtube_auth,
  ) {
    const newChannelData = this.youtubeChannelRepository.create({
      ...youtube_channels,
      influencer: influencer_id,
      youtube_auth_data: auth_id,
    });
    return await this.youtubeChannelRepository.save(newChannelData);
  }

  async updateYoutubeAuthData(
    id: number,
    updateYoutubeAuthDto: CreateYoutubeAuthDto,
  ) {
    return await this.youtubeAuthRepository.update(id, {
      is_active: true,
      ...updateYoutubeAuthDto,
    });
  }

  async updateChannelData(
    id: number,
    youtube_channels: CreateYoutubeChannelDetailsDto,
  ) {
    return await this.youtubeChannelRepository.update(id, youtube_channels);
  }

  async updateAccessToken(
    id: number,
    updateYoutubeAuthAccessTokenDto: UpdateAccessTokenDto,
  ) {
    return await this.youtubeAuthRepository.update(id, {
      is_active: true,
      ...updateYoutubeAuthAccessTokenDto,
    });
  }

  async findChannelsDataByInfluencerId(id: number) {
    return await this.youtubeChannelRepository.findOne({
      where: { influencer: { id } },
    });
  }

  async getYoutubeChannelAuthData(id: number) {
    return await this.youtubeAuthRepository.findOne({
      where: { id },
    });
  }

  async getAccessTokenByChannelId(id: number) {
    const authData = await this.youtubeAuthRepository.findOne({
      where: { youtube_channel_data: { id } },
    });

    const timeDifference = Math.floor(
      (Date.now() - authData.updated_at.getTime()) / 1000,
    );
    if (timeDifference > 3589) {
      const newAccessToken = await this.getNewAccessToken(
        authData.refresh_token,
      );
      await this.updateAccessToken(authData.id, newAccessToken);
      return newAccessToken.access_token;
    } else {
      return authData.access_token;
    }
  }

  async getNewAccessToken(refresh_token: string) {
    const baseUriForTokenRefresh = `https://accounts.google.com/o/oauth2/token`;
    const params = {
      grant_type: 'refresh_token',
      refresh_token,
      client_id: process.env.YOUTUBE_CLIENT_ID,
      client_secret: process.env.YOUTUBE_CLIENT_SECRET,
    };
    const access_tokenResponse: AxiosResponse<any> = await axios.post(
      baseUriForTokenRefresh,
      {
        params: params,
      },
    );
    const updateAccessTokenData: UpdateAccessTokenDto =
      access_tokenResponse.data;
    return updateAccessTokenData;
  }

  async StoreYoutubeVideosList(
    videoData: createVideoDataDto[],
    youtubeChannelData: Youtube_channel_details,
  ) {
    videoData.map(async (video) => {
      if (youtubeChannelData.channel_id === video.youtube_channel_id) {
        const youtubeVideo = this.youtubeVideoRepository.create({
          ...video,
          youtube_channel_details: youtubeChannelData,
        });
        await this.youtubeVideoRepository.save(youtubeVideo);
      }
      return null;
    });
  }

  async storeChannelDemoGraphy(
    demographyData,
    youtube_channel_id: string,
    youtube_channel_details: Youtube_channel_details,
  ) {
    // console.log(demographyData);
    const { channelGeoLocationData, channelAudienceDemographyData } =
      demographyData;
    const channelGeoLocation = this.transformToObjectArray(
      channelGeoLocationData,
    );
    // console.log('hello 4', channelGeoLocation);
    const savedGeolocationData = channelGeoLocation.map(async (geoLocation) => {
      const createGeolocationData =
        this.youtubeChannelGeographyDemographyRepository.create({
          youtube_channel_id,
          cityName: geoLocation.city,
          country: geoLocation.country,
          views: `${geoLocation.views}`,
          channelDetails: youtube_channel_details,
        });

      return await this.youtubeChannelGeographyDemographyRepository.save(
        createGeolocationData,
      );
    });
    const savedAudienceDemographyDataResult = await Promise.all(
      savedGeolocationData,
    );
    // console.log('hello 5', savedAudienceDemographyDataResult);
    // const channelAudienceDataObject = this.transformToObjectArray(
    //   channelAudienceDemographyData,
    // );

    // console.log('hello 6', channelAudienceDataObject);

    const AudienceData = this.transformToObjectArrayForAudienceDemography(
      channelAudienceDemographyData,
    );

    const createAudienceDemographyDataObject = {
      youtube_channel_id,
      channelDetails: youtube_channel_details,
    };
    AudienceData.forEach((demographic) => {
      const key = Object.keys(demographic)[0]; // Assuming each object in AudienceData has only one key
      const value = demographic[key];

      createAudienceDemographyDataObject[key] = value;
    });
    const createAudienceDemographyData =
      this.youtubeChannelDemographyRepository.create(
        createAudienceDemographyDataObject,
      );
    const savedAudienceDemographyData =
      await this.youtubeChannelDemographyRepository.save(
        createAudienceDemographyData,
      );
    return { savedGeolocationData, savedAudienceDemographyData };
  }

  transformToObjectArray(inputObject) {
    const columnHeaders = inputObject.columnHeaders.map(
      (header) => header.name,
    );
    const resultArray = inputObject.rows.map((row) => {
      const rowObject = {};
      row.forEach((value, index) => {
        rowObject[columnHeaders[index]] = value;
      });
      return rowObject;
    });
    return resultArray;
  }

  transformToObjectArrayForAudienceDemography(inputObject) {
    const columnHeaders = inputObject.columnHeaders.map(
      (header) => header.name,
    );
    const resultArray = inputObject.rows.map((row) => {
      const rowObject = {};
      rowObject[
        `${row[columnHeaders.indexOf('gender')]}_${
          row[columnHeaders.indexOf('ageGroup')]
        }`
      ] = row[columnHeaders.indexOf('viewerPercentage')];
      return rowObject;
    });
    return resultArray;
  }
  async getVideos() {
    return await this.youtubeVideoRepository.find({});
  }
}
