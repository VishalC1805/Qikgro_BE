import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { InfluencersService } from './services/influencers/influencers.service';
import { InfluencersController } from './controllers/influencers/influencers.controller';
import { Influencer } from 'src/typeorm/influencer/influencer.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CampaignsController } from './controllers/campaigns/campaigns.controller';
import { CampaignsService } from './services/campaigns/campaigns.service';
import { Campaign } from 'src/typeorm/marketer/campaign.entity';
import { CampaignCollaborationStatus } from 'src/typeorm/marketer/campaign_collaborations_status.entity';
import { InstagramBasic } from 'src/typeorm/platforms/instagram/instagramBasic.entity';
import { AuthMiddleware } from 'src/utils/middlewares/auth-middleware/auth-middleware.middleware';
import { SocialProfilesController } from './controllers/social-profiles/social-profiles.controller';
import { SocialProfileService } from './services/social-profile/social-profile.service';
import { Youtube_auth } from 'src/typeorm/platforms/youtube/youtube_auth.entity';
import { Youtube_channel_details } from 'src/typeorm/platforms/youtube/youtube_channels.entity';
import { Youtube_video } from 'src/typeorm/platforms/youtube/youtube_videos.entity';
import { GoogleAuthService } from 'src/google-auth/services/google-auth/google-auth.service';
import { FileGetUrlService } from 'src/file-uploader/services/file-get-url/file-get-url.service';
import { Geographic_location } from 'src/typeorm/geographic_location.entity';
import { NichesCategories } from 'src/typeorm/niches_categories.entity';
import { Languages } from 'src/typeorm/languages.entity';
import { YoutubeChannelGeographyDemography } from 'src/typeorm/platforms/youtube/youtubeChannelGeoDemography.entity';
import { YoutubeChannelDemography } from 'src/typeorm/platforms/youtube/youtubeChannelsDeography.entity';
import { InstagramAccountDemographyInsights } from 'src/typeorm/platforms/instagram/instagramAudienceDemography.entity';
import { InstagramProfileInsight } from 'src/typeorm/platforms/instagram/instagramProfileInsights.entity';
import { IgMedia } from 'src/typeorm/platforms/instagram/media/igMedia.entity';
import { FileUploaderService } from 'src/file-uploader/services/file-uploader/file-uploader.service';
import { ImagesPicture } from 'src/typeorm/imagesPicture.entity';
import { CampaignIgDeliverables } from 'src/typeorm/campaign_report/campaignIgDeliverables.entity';
import { InstagramServicePrices } from 'src/typeorm/influencer/influencer_services/instagram_service_price.entity';
import { InfluencerServicePrices } from 'src/typeorm/influencer/influencer_services/influencer_service_prices.entity';
import { CampaignDeliverableContentStatus } from 'src/typeorm/campaignDeliverableStatus.entity';
import { MobileController } from './controllers/mobile/mobile.controller';
import { BankDetail } from 'src/typeorm/admin/bankDetails.entity';
import { Pin_code } from 'src/typeorm/pinCode.entity';
import { Addresses } from 'src/typeorm/addresses.entity';
import { CampaignInfluencerAgreement } from 'src/typeorm/campaign_report/campaignAgreement.entity';
import { FeatureNews } from 'src/typeorm/featureNews.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Influencer,
      Campaign,
      CampaignCollaborationStatus,
      InstagramBasic,
      Youtube_auth,
      Youtube_channel_details,
      Youtube_video,
      Geographic_location,
      NichesCategories,
      Languages,
      YoutubeChannelGeographyDemography,
      YoutubeChannelDemography,
      InstagramAccountDemographyInsights,
      InstagramProfileInsight,
      IgMedia,
      ImagesPicture,
      CampaignIgDeliverables,
      InstagramServicePrices,
      InfluencerServicePrices,
      CampaignDeliverableContentStatus,
      BankDetail,
      Pin_code,
      Addresses,
      CampaignInfluencerAgreement,
      FeatureNews,
    ]),
  ],
  controllers: [
    InfluencersController,
    CampaignsController,
    SocialProfilesController,
    MobileController,
  ],
  providers: [
    {
      provide: 'INFLUENCER_SERVICE',
      useClass: InfluencersService,
    },
    {
      provide: 'CAMPAIGN_SERVICES',
      useClass: CampaignsService,
    },
    {
      provide: 'SOCIAL_PROFILE_SERVICE',
      useClass: SocialProfileService,
    },
    {
      provide: 'GOOGLE_AUTH_SERVICE',
      useClass: GoogleAuthService,
    },
    {
      provide: 'FILE_GET_SERVICES',
      useClass: FileGetUrlService,
    },
    {
      provide: 'FILE_UPLOADER_SERVICES',
      useClass: FileUploaderService,
    },
  ],
})
export class InfluencersModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes(
      {
        path: '/api/influencer/profile/instagram/auth-manually',
        method: RequestMethod.POST,
      },
      {
        path: '/api/social-profiles/youtube',
        method: RequestMethod.GET,
      },
      {
        path: '/api/influencer_campaigns/campaigns',
        method: RequestMethod.GET,
      },
      {
        path: '/api/influencer_campaigns/campaign/:id',
        method: RequestMethod.GET,
      },
      {
        path: 'api/influencer/personal_details-update',
        method: RequestMethod.PUT,
      },
      {
        path: 'api/influencer/personal_details',
        method: RequestMethod.GET,
      },
      {
        path: 'api/influencer_campaigns/apply_campaign/:id',
        method: RequestMethod.POST,
      },
      {
        path: 'api/influencer_campaigns/my-collaborations/:status',
        method: RequestMethod.GET,
      },
      {
        path: 'api/influencer_campaigns/collab/:id',
        method: RequestMethod.GET,
      },
      {
        path: 'api/influencer/instagram_update_pricing',
        method: RequestMethod.POST,
      },
      {
        path: 'api/influencer/influencer_pricing',
        method: RequestMethod.GET,
      },
      {
        path: 'api/influencer_campaigns/campaign_collab/:id',
        method: RequestMethod.GET,
      },
      {
        path: 'api/influencer_campaigns/uploadDeliverable/:id',
        method: RequestMethod.POST,
      },
      {
        path: 'api/influencer/update_bank_detail',
        method: RequestMethod.POST,
      },
      {
        path: 'api/influencer/bank_detail',
        method: RequestMethod.GET,
      },
      {
        path: 'api/influencer_campaigns/campaign_agreement/:id',
        method: RequestMethod.GET,
      },
      {
        path: 'api/mobile/campaigns',
        method: RequestMethod.GET,
      },
      {
        path: 'api/mobile/general_details',
        method: RequestMethod.GET,
      },
      {
        path: 'api/mobile/update_address',
        method: RequestMethod.POST,
      },
      {
        path: 'api/mobile/address',
        method: RequestMethod.GET,
      },
      {
        path: 'api/mobile/personal_details',
        method: RequestMethod.GET,
      },
      {
        path: 'api/mobile/my-campaigns',
        method: RequestMethod.GET,
      },
      {
        path: 'api/mobile/small_campaigns',
        method: RequestMethod.GET,
      },
      {
        path: 'api/mobile/feature_news',
        method: RequestMethod.GET,
      },
    );
  }
}
