import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { AdminController } from './controllers/admin/admin.controller';
import { CampaignReviewDetails } from 'src/typeorm/admin/campaign_reviewed/campaign_reviewed_details.entity';
import { Admin } from 'src/typeorm/admin/admin.entity';
import { AdminService } from './services/admin/admin.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Campaign } from 'src/typeorm/marketer/campaign.entity';
import { AuthMiddleware } from 'src/utils/middlewares/auth-middleware/auth-middleware.middleware';
import { User } from 'src/typeorm/user.entity';
import { Influencer } from 'src/typeorm/influencer/influencer.entity';
import { NichesCategories } from 'src/typeorm/niches_categories.entity';
import { Geographic_location } from 'src/typeorm/geographic_location.entity';
import { Marketer } from 'src/typeorm/marketer/marketer.entity';
import { Review } from 'src/typeorm/review.entity';
import { Addresses } from 'src/typeorm/addresses.entity';
import { EmployeeSatisfaction } from 'src/typeorm/employeeSatisfaction.entity';
import { Appreciation } from 'src/typeorm/appreciation.entity';
import { FileUploaderService } from 'src/file-uploader/services/file-uploader/file-uploader.service';
import { ImagesPicture } from 'src/typeorm/imagesPicture.entity';
import { Blog } from 'src/typeorm/blog.entity';
import { Attendance } from 'src/typeorm/attendance.entity';
import { ActivityStatus } from 'src/typeorm/activityStatus.entity';
import { BankDetail } from 'src/typeorm/admin/bankDetails.entity';
import { MarketerTags } from 'src/typeorm/marketerTag.entity';
import { Languages } from 'src/typeorm/languages.entity';
import { CompanySize } from 'src/typeorm/companySize.entity';
import { Brand } from 'src/typeorm/brand.entity';
import { CampaignCollaborationPricing } from 'src/typeorm/marketer/campaign_collaborations_pricing.entity';
import { CampaignCollaborationStatus } from 'src/typeorm/marketer/campaign_collaborations_status.entity';
import { CampaignIgDeliverables } from 'src/typeorm/campaign_report/campaignIgDeliverables.entity';
import { CampaignInfluencerAgreement } from 'src/typeorm/campaign_report/campaignAgreement.entity';
import { CampaignPaymentMarketerInstalment } from 'src/typeorm/payment/camapign/installmentMarketer.entity';
import { CampaignPaymentInfluencerInstallment } from 'src/typeorm/payment/camapign/installmentInfluencer.entity';
import { FeatureNews } from 'src/typeorm/featureNews.entity';
import { NotificationsGateway } from 'src/notifications/notifications.gateway';
import { NotificationService } from 'src/notifications/services/notification/notification.service';
import { NotificationMessage } from 'src/typeorm/notification.entity';
@Module({
  imports: [
    TypeOrmModule.forFeature([
      Admin,
      CampaignReviewDetails,
      Campaign,
      User,
      Influencer,
      NichesCategories,
      Geographic_location,
      Marketer,
      Addresses,
      Review,
      EmployeeSatisfaction,
      Appreciation,
      ImagesPicture,
      Blog,
      Attendance,
      ActivityStatus,
      BankDetail,
      Languages,
      MarketerTags,
      CompanySize,
      Brand,
      CampaignCollaborationPricing,
      CampaignCollaborationStatus,
      CampaignIgDeliverables,
      CampaignInfluencerAgreement,
      CampaignPaymentMarketerInstalment,
      CampaignPaymentInfluencerInstallment,
      FeatureNews,
      NotificationMessage,
    ]),
  ],
  controllers: [AdminController],
  providers: [
    {
      provide: 'ADMIN_SERVICE',
      useClass: AdminService,
    },
    {
      provide: 'FILE_UPLOADER_SERVICE',
      useClass: FileUploaderService,
    },
    NotificationsGateway,
    NotificationService,
  ],
})
export class AdminModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes(
      {
        path: 'api/admin/campaign_review_feedback/:id',
        method: RequestMethod.POST,
      },
      {
        path: 'api/admin/campaign_review_request/:id',
        method: RequestMethod.GET,
      },
      {
        path: 'api/admin/campaigns',
        method: RequestMethod.GET,
      },
      {
        path: 'api/admin/view_campaign/:id',
        method: RequestMethod.GET,
      },
      {
        path: 'api/admin/profile',
        method: RequestMethod.GET,
      },
      {
        path: 'api/admin/influencer/manager',
        method: RequestMethod.POST,
      },
      {
        path: 'api/admin/create/employee',
        method: RequestMethod.POST,
      },
      {
        path: 'api/admin/review/influencer',
        method: RequestMethod.POST,
      },
      {
        path: 'api/admin/update-address',
        method: RequestMethod.POST,
      },
      {
        path: 'api/admin/appreciate',
        method: RequestMethod.POST,
      },
      {
        path: 'am3/update/influencer_price/:id',
        method: RequestMethod.PUT,
      },
      {
        path: 'api/admin/am1/birthday',
        method: RequestMethod.GET,
      },
      {
        path: 'api/admin/post_blog',
        method: RequestMethod.POST,
      },
      {
        path: 'api/admin/attendance_activity',
        method: RequestMethod.POST,
      },
      {
        path: 'api/admin/update-profile',
        method: RequestMethod.POST,
      },
      {
        path: 'api/admin/role',
        method: RequestMethod.GET,
      },
      {
        path: 'api/admin/marketer',
        method: RequestMethod.GET,
      },
      {
        path: '/api/admin/am2/marketer',
        method: RequestMethod.GET,
      },
      {
        path: '/api/admin/am1/influencer',
        method: RequestMethod.GET,
      },
      {
        path: '/api/admin/am2/assign-company-size',
        method: RequestMethod.POST,
      },
      {
        path: '/api/admin/am2/assign-tag',
        method: RequestMethod.POST,
      },
      {
        path: '/api/admin/am3/campaigns',
        method: RequestMethod.GET,
      },
      {
        path: '/api/admin/seed_location',
        method: RequestMethod.GET,
      },
      {
        path: '/api/admin/am2/review_marketer',
        method: RequestMethod.POST,
      },
      {
        path: '/api/admin/am1/influencer_reviews/:id',
        method: RequestMethod.GET,
      },
      {
        path: '/api/admin/am3/campaign/influencer_breakdown/:id',
        method: RequestMethod.GET,
      },
      {
        path: '/api/admin/am3/campaign_agreement_details/:collabId',
        method: RequestMethod.GET,
      },
      {
        path: '/api/admin/am3/campaign_agreement/new',
        method: RequestMethod.POST,
      },
      {
        path: '/api/admin/am3/payment/schedule',
        method: RequestMethod.GET,
      },
      {
        path: '/api/admin/am3/influencer_payment/installment/:installmentId',
        method: RequestMethod.GET,
      },
      {
        path: '/api/admin/am3/hire_influencer/:collabId',
        method: RequestMethod.POST,
      },
      {
        path: '/api/admin/feature_news/create',
        method: RequestMethod.POST,
      },
    );
  }
}
