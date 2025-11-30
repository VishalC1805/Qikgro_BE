import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MarketersController } from './controllers/marketers/marketers.controller';
import { CampaignsController } from './controllers/campaigns/campaigns.controller';
import { MarketersService } from './services/marketers/marketers.service';
import { UsersService } from 'src/users/service/users/users.service';
import { CampaignsService } from './services/campaigns/campaigns.service';
import { FileGetUrlService } from 'src/file-uploader/services/file-get-url/file-get-url.service';
import { InfluencersService } from 'src/influencers/services/influencers/influencers.service';
import { AuthMiddleware } from 'src/utils/middlewares/auth-middleware/auth-middleware.middleware';
import { Marketer } from 'src/typeorm/marketer/marketer.entity';
import { User } from 'src/typeorm/user.entity';
import { Youtube_channel_details } from 'src/typeorm/platforms/youtube/youtube_channels.entity';
import { NichesCategories } from 'src/typeorm/niches_categories.entity';
import { AudienceDemography } from 'src/typeorm/audience_demography.entity';
import { Influencer } from 'src/typeorm/influencer/influencer.entity';
import { InstagramDeliverables } from 'src/typeorm/marketer/instagram-deliverables.entity';
import { YoutubeDeliverables } from 'src/typeorm/marketer/YoutubeDeliverables.entity';
import { Geographic_location } from 'src/typeorm/geographic_location.entity';
import { Languages } from 'src/typeorm/languages.entity';
import { CampaignInfluencerCountCategory } from 'src/typeorm/marketer/campaignInfluencerCount.entity';
import { CampaignInfluencerCategory } from 'src/typeorm/marketer/campaignInfluencerCategory.entity';
import { CampaignTentativeBudget } from 'src/typeorm/marketer/campaignBudget.entity';
import { CampaignProduct } from 'src/typeorm/marketer/campaignProduct.entity';
import { ImagesPicture } from 'src/typeorm/imagesPicture.entity';
import { CampaignEventDates } from 'src/typeorm/marketer/campaign_dates.entity';
import { Brand } from 'src/typeorm/brand.entity';
import { InstagramBasic } from 'src/typeorm/platforms/instagram/instagramBasic.entity';
import { SavedInfluencers } from 'src/typeorm/marketer/savedInfluencers.entity';
import { CampaignCollaborationStatus } from 'src/typeorm/marketer/campaign_collaborations_status.entity';
import { ActionTimeline } from 'src/typeorm/timeAction.entity';
import { InstagramAccountDemographyInsights } from 'src/typeorm/platforms/instagram/instagramAudienceDemography.entity';
import { InstagramProfileInsight } from 'src/typeorm/platforms/instagram/instagramProfileInsights.entity';
import { IgMedia } from 'src/typeorm/platforms/instagram/media/igMedia.entity';
import { CampaignIgDeliverables } from 'src/typeorm/campaign_report/campaignIgDeliverables.entity';
import { IgPostMediaInsight } from 'src/typeorm/campaign_report/instagram/ig_post/ig_postMedia.entity';
import { IgStoryMediaInsight } from 'src/typeorm/campaign_report/instagram/ig_stories/ig_storiesMedia.entity';
import { Admin } from 'src/typeorm/admin/admin.entity';
import { InstagramServicePrices } from 'src/typeorm/influencer/influencer_services/instagram_service_price.entity';
import { InfluencerServicePrices } from 'src/typeorm/influencer/influencer_services/influencer_service_prices.entity';
import { Campaign } from 'src/typeorm/marketer/campaign.entity';
import { Blog } from 'src/typeorm/blog.entity';
import { BankDetail } from 'src/typeorm/admin/bankDetails.entity';
import { Pin_code } from 'src/typeorm/pinCode.entity';
import { Addresses } from 'src/typeorm/addresses.entity';
import { NotificationService } from 'src/notifications/services/notification/notification.service';
import { NotificationsGateway } from 'src/notifications/notifications.gateway';
import { NotificationMessage } from 'src/typeorm/notification.entity';
import { MarketerActionUsageService } from './services/marketer_action/marketer_action.service';
import { MarketerActionsUsage } from 'src/typeorm/marketer/marketerActionsUsage.entity';
import { MarketerActionMiddleware } from 'src/utils/middlewares/marketer-action/marketer-action.middleware';
import { CampaignCollaborationPricing } from 'src/typeorm/marketer/campaign_collaborations_pricing.entity';
import { CampaignDeliverableContentStatus } from 'src/typeorm/campaignDeliverableStatus.entity';
import { CampaignPaymentMarketerInstalment } from 'src/typeorm/payment/camapign/installmentMarketer.entity';
import { FeatureNews } from 'src/typeorm/featureNews.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      InstagramDeliverables,
      YoutubeDeliverables,
      Marketer,
      User,
      Youtube_channel_details,
      Campaign,
      NichesCategories,
      AudienceDemography,
      Influencer,
      Geographic_location,
      Languages,
      CampaignInfluencerCountCategory,
      CampaignInfluencerCategory,
      CampaignTentativeBudget,
      CampaignProduct,
      ImagesPicture,
      CampaignEventDates,
      Brand,
      InstagramBasic,
      SavedInfluencers,
      CampaignCollaborationStatus,
      ActionTimeline,
      InstagramAccountDemographyInsights,
      InstagramProfileInsight,
      IgMedia,
      CampaignIgDeliverables,
      IgPostMediaInsight,
      IgStoryMediaInsight,
      Admin,
      InstagramServicePrices,
      InfluencerServicePrices,
      Blog,
      BankDetail,
      Pin_code,
      Addresses,
      NotificationMessage,
      MarketerActionsUsage,
      CampaignCollaborationPricing,
      CampaignDeliverableContentStatus,
      CampaignPaymentMarketerInstalment,
      FeatureNews,
    ]),
  ],
  controllers: [MarketersController, CampaignsController],
  providers: [
    {
      provide: 'MARKETER_SERVICE',
      useClass: MarketersService,
    },
    {
      provide: 'USER_SERVICE',
      useClass: UsersService,
    },
    {
      provide: 'CAMPAIGN_SERVICE',
      useClass: CampaignsService,
    },
    {
      provide: 'FILE_GET_SERVICES',
      useClass: FileGetUrlService,
    },
    {
      provide: 'INFLUENCER_SERVICE',
      useClass: InfluencersService,
    },
    {
      provide: 'MARKETER_ACTION_USAGE_SERVICES',
      useClass: MarketerActionUsageService,
    },
    NotificationsGateway,
    NotificationService,
  ],
})
export class MarketersModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes(
      {
        path: 'api/marketers/create',
        method: RequestMethod.POST,
      },
      {
        path: 'api/campaign/create',
        method: RequestMethod.POST,
      },
      {
        path: 'api/marketer_campaign/v2/create',
        method: RequestMethod.POST,
      },
      {
        path: 'api/marketer_campaign/my-campaign/all',
        method: RequestMethod.GET,
      },
      {
        path: 'api/marketer_campaign/my-campaign/draft',
        method: RequestMethod.GET,
      },
      {
        path: 'api/marketer_campaign/my-campaign/active',
        method: RequestMethod.GET,
      },
      {
        path: 'api/marketer_campaign/my-campaign/under_review',
        method: RequestMethod.GET,
      },
      {
        path: 'api/marketer_campaign/my-campaign/archive',
        method: RequestMethod.GET,
      },
      {
        path: 'api/marketer_campaign/my-campaign/completed',
        method: RequestMethod.GET,
      },
      {
        path: 'api/marketer_campaign/create-new',
        method: RequestMethod.POST,
      },
      {
        path: 'api/marketers/brand-update',
        method: RequestMethod.POST,
      },
      {
        path: 'api/marketers/brand',
        method: RequestMethod.GET,
      },
      {
        path: 'api/marketer_campaign/influencer-collaboration/:id',
        method: RequestMethod.POST,
      },
      {
        path: 'api/marketers/saved-influencer',
        method: RequestMethod.GET,
      },
      {
        path: 'api/marketer_campaign/campaign-collabs/:id',
        method: RequestMethod.GET,
      },
      {
        path: 'api/marketer_campaign/report/influencer_board/:campaignId',
        method: RequestMethod.GET,
      },
      {
        path: 'api/marketer_campaign/report/content_break/:deliverableId',
        method: RequestMethod.GET,
      },

      {
        path: 'api/marketer_campaign/report/kpi/:id',
        method: RequestMethod.GET,
      },
      {
        path: 'api/marketer_campaign/collab-request',
        method: RequestMethod.GET,
      },
      {
        path: 'api/marketer_campaign/campaign/:id',
        method: RequestMethod.GET,
      },
      {
        path: 'api/marketer_campaign/delete_campaign/:id',
        method: RequestMethod.DELETE,
      },
      {
        path: 'api/marketer_campaign/content/request/:campaignId',
        method: RequestMethod.GET,
      },
      {
        path: 'api/marketer_campaign/content/view/:contentId',
        method: RequestMethod.GET,
      },
      {
        path: 'api/marketer_campaign/content/verify-update/:contentId',
        method: RequestMethod.POST,
      },
      {
        path: 'api/marketer_campaign/campaign_content/all',
        method: RequestMethod.GET,
      },
      {
        path: 'api/marketer_campaign/campaign_content/all',
        method: RequestMethod.GET,
      },
    );
  }
}

@Module({
  imports: [
    TypeOrmModule.forFeature([
      InstagramDeliverables,
      YoutubeDeliverables,
      Marketer,
      User,
      Youtube_channel_details,
      Campaign,
      NichesCategories,
      AudienceDemography,
      Influencer,
      Geographic_location,
      Languages,
      CampaignInfluencerCountCategory,
      CampaignInfluencerCategory,
      CampaignTentativeBudget,
      CampaignProduct,
      ImagesPicture,
      CampaignEventDates,
      Brand,
      InstagramBasic,
      SavedInfluencers,
      CampaignCollaborationStatus,
      ActionTimeline,
      InstagramAccountDemographyInsights,
      InstagramProfileInsight,
      IgMedia,
      CampaignIgDeliverables,
      IgPostMediaInsight,
      IgStoryMediaInsight,
      Admin,
      InstagramServicePrices,
      InfluencerServicePrices,
      Blog,
      BankDetail,
      Pin_code,
      Addresses,
      NotificationMessage,
      MarketerActionsUsage,
      CampaignCollaborationPricing,
      CampaignDeliverableContentStatus,
      CampaignPaymentMarketerInstalment,
      FeatureNews,
    ]),
  ],
  controllers: [MarketersController, CampaignsController],
  providers: [
    {
      provide: 'MARKETER_SERVICE',
      useClass: MarketersService,
    },
    {
      provide: 'USER_SERVICE',
      useClass: UsersService,
    },
    {
      provide: 'CAMPAIGN_SERVICE',
      useClass: CampaignsService,
    },
    {
      provide: 'FILE_GET_SERVICES',
      useClass: FileGetUrlService,
    },
    {
      provide: 'INFLUENCER_SERVICE',
      useClass: InfluencersService,
    },
    {
      provide: 'MARKETER_ACTION_USAGE_SERVICES',
      useClass: MarketerActionUsageService,
    },
    NotificationsGateway,
    NotificationService,
  ],
})
export class MarketersActionUsageModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware, MarketerActionMiddleware).forRoutes(
      {
        path: 'api/marketers/influencer-marketplace',
        method: RequestMethod.GET,
      },
      {
        path: 'api/marketers/save-influencer/:id',
        method: RequestMethod.PATCH,
      },
      {
        path: 'api/marketers/influencer/:id',
        method: RequestMethod.GET,
      },
      {
        path: 'api/marketers/influencer/contact/:id',
        method: RequestMethod.GET,
      },
      {
        path: 'api/marketers/influencer-profile/:id',
        method: RequestMethod.GET,
      },
    );
  }
}
