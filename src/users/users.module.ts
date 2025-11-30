import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { UsersController } from './controllers/users/users.controller';
import { UsersService } from './service/users/users.service';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/typeorm/user.entity';
import { JwtModule } from '@nestjs/jwt';
import { JwtSignOptions } from '@nestjs/jwt/dist/interfaces/jwt-module-options.interface';
import { AuthMiddleware } from '../utils/middlewares/auth-middleware/auth-middleware.middleware';
import { Youtube_channel_details } from 'src/typeorm/platforms/youtube/youtube_channels.entity';
import { InfluencersService } from 'src/influencers/services/influencers/influencers.service';
import { Influencer } from 'src/typeorm/influencer/influencer.entity';
import { Marketer } from 'src/typeorm/marketer/marketer.entity';
import { InstagramBasic } from 'src/typeorm/platforms/instagram/instagramBasic.entity';
import { ImagesPicture } from 'src/typeorm/imagesPicture.entity';
import { FileGetUrlService } from 'src/file-uploader/services/file-get-url/file-get-url.service';
import { Geographic_location } from 'src/typeorm/geographic_location.entity';
import { NichesCategories } from 'src/typeorm/niches_categories.entity';
import { Languages } from 'src/typeorm/languages.entity';
import { GmailService } from 'src/google-auth/services/gmail/gmail.service';
import { AdminService } from 'src/admin/services/admin/admin.service';
import { Admin } from 'src/typeorm/admin/admin.entity';
import { Campaign } from 'src/typeorm/marketer/campaign.entity';
import { CampaignReviewDetails } from 'src/typeorm/admin/campaign_reviewed/campaign_reviewed_details.entity';
import { InstagramAccountDemographyInsights } from 'src/typeorm/platforms/instagram/instagramAudienceDemography.entity';
import { InstagramProfileInsight } from 'src/typeorm/platforms/instagram/instagramProfileInsights.entity';
import { IgMedia } from 'src/typeorm/platforms/instagram/media/igMedia.entity';
import { InstagramServicePrices } from 'src/typeorm/influencer/influencer_services/instagram_service_price.entity';
import { InfluencerServicePrices } from 'src/typeorm/influencer/influencer_services/influencer_service_prices.entity';
import { Review } from 'src/typeorm/review.entity';
import { Addresses } from 'src/typeorm/addresses.entity';
import { EmployeeSatisfaction } from 'src/typeorm/employeeSatisfaction.entity';
import { Appreciation } from 'src/typeorm/appreciation.entity';
import { Blog } from 'src/typeorm/blog.entity';
import { Attendance } from 'src/typeorm/attendance.entity';
import { ActivityStatus } from 'src/typeorm/activityStatus.entity';
import { BankDetail } from 'src/typeorm/admin/bankDetails.entity';
import { MarketerTags } from 'src/typeorm/marketerTag.entity';
import { Pin_code } from 'src/typeorm/pinCode.entity';
import { CompanySize } from 'src/typeorm/companySize.entity';
import { Brand } from 'src/typeorm/brand.entity';
import { CampaignCollaborationPricing } from 'src/typeorm/marketer/campaign_collaborations_pricing.entity';
import { CampaignCollaborationStatus } from 'src/typeorm/marketer/campaign_collaborations_status.entity';
import { CampaignIgDeliverables } from 'src/typeorm/campaign_report/campaignIgDeliverables.entity';
import { CampaignInfluencerAgreement } from 'src/typeorm/campaign_report/campaignAgreement.entity';
import { CampaignPaymentMarketerInstalment } from 'src/typeorm/payment/camapign/installmentMarketer.entity';
import { CampaignPaymentInfluencerInstallment } from 'src/typeorm/payment/camapign/installmentInfluencer.entity';
import { FeatureNews } from 'src/typeorm/featureNews.entity';
@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Influencer,
      Youtube_channel_details,
      Marketer,
      InstagramBasic,
      ImagesPicture,
      Geographic_location,
      NichesCategories,
      Languages,
      Admin,
      Campaign,
      CampaignReviewDetails,
      InstagramAccountDemographyInsights,
      InstagramProfileInsight,
      IgMedia,
      InstagramServicePrices,
      InfluencerServicePrices,
      Review,
      Addresses,
      EmployeeSatisfaction,
      Appreciation,
      Blog,
      Attendance,
      ActivityStatus,
      BankDetail,
      MarketerTags,
      Pin_code,
      CompanySize,
      Brand,
      CampaignCollaborationStatus,
      CampaignCollaborationPricing,
      CampaignIgDeliverables,
      CampaignInfluencerAgreement,
      CampaignPaymentMarketerInstalment,
      CampaignPaymentInfluencerInstallment,
      FeatureNews,
    ]),
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: process.env.JWT_SECRET,
        signOptions: {
          expiresIn: Number(process.env.JWT_EXPIRES_IN),
        } as JwtSignOptions,
      }),
    }),
    ConfigModule,
  ],
  controllers: [UsersController],
  providers: [
    {
      provide: 'USERS_SERVICE',
      useClass: UsersService,
    },
    {
      provide: 'INFLUENCER_SERVICE',
      useClass: InfluencersService,
    },
    {
      provide: 'FILE_GET_SERVICES',
      useClass: FileGetUrlService,
    },
    {
      provide: 'GMAIL_SERVICES',
      useClass: GmailService,
    },
    {
      provide: 'ADMIN_SERVICE',
      useClass: AdminService,
    },
  ],
})
export class UsersModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes(
      {
        path: 'api/users/profile',
        method: RequestMethod.GET,
      },
      {
        path: 'api/users/verify-otp',
        method: RequestMethod.POST,
      },
      {
        path: 'api/users/forgot-password-otp_verify',
        method: RequestMethod.POST,
      },
      {
        path: 'api/users/reset-otp',
        method: RequestMethod.POST,
      },
      {
        path: 'api/users/profile-update',
        method: RequestMethod.PUT,
      },
      {
        path: 'api/users/update-password',
        method: RequestMethod.POST,
      },
      {
        path: 'api/users/profile-picture',
        method: RequestMethod.GET,
      },
      {
        path: 'api/users/refresh/token',
        method: RequestMethod.POST,
      },
    );
  }
}
