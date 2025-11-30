import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { FileUploaderControllerController } from './controllers/file-uploader/file-uploader.controller';
import { FileUploaderService } from './services/file-uploader/file-uploader.service';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { FileGetUrlController } from './controllers/file-get-url/file-get-url.controller';
import { FileGetUrlService } from './services/file-get-url/file-get-url.service';
import { ImagesPicture } from 'src/typeorm/imagesPicture.entity';
import { UsersService } from 'src/users/service/users/users.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Influencer } from 'src/typeorm/influencer/influencer.entity';
import { Marketer } from 'src/typeorm/marketer/marketer.entity';
import { InstagramBasic } from 'src/typeorm/platforms/instagram/instagramBasic.entity';
import { Youtube_channel_details } from 'src/typeorm/platforms/youtube/youtube_channels.entity';
import { User } from 'src/typeorm/user.entity';
import { AuthMiddleware } from 'src/utils/middlewares/auth-middleware/auth-middleware.middleware';
import { MarketersService } from 'src/marketers/services/marketers/marketers.service';
import { Brand } from 'src/typeorm/brand.entity';
import { NichesCategories } from 'src/typeorm/niches_categories.entity';
import { SavedInfluencers } from 'src/typeorm/marketer/savedInfluencers.entity';
import { Admin } from 'src/typeorm/admin/admin.entity';
import { Geographic_location } from 'src/typeorm/geographic_location.entity';
import { Blog } from 'src/typeorm/blog.entity';
import { AdminService } from 'src/admin/services/admin/admin.service';

@Module({
  imports: [
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => [
        {
          ttl: config.get('THROTTLE_TTL'),
          limit: config.get('THROTTLE_LIMIT'),
        },
      ],
    }),
    TypeOrmModule.forFeature([
      User,
      Influencer,
      Youtube_channel_details,
      Marketer,
      InstagramBasic,
      ImagesPicture,
      Brand,
      NichesCategories,
      SavedInfluencers,
      Admin,
      Geographic_location,
      Blog,
    ]),
  ],
  controllers: [FileUploaderControllerController, FileGetUrlController],
  providers: [
    FileGetUrlService,
    {
      provide: 'FILE_GET_SERVICES',
      useClass: FileGetUrlService,
    },
    {
      provide: 'APP_GUARD',
      useClass: ThrottlerGuard,
    },
    {
      provide: 'USERS_SERVICE',
      useClass: UsersService,
    },
    {
      provide: 'MARKETER_SERVICE',
      useClass: MarketersService,
    },
    FileUploaderService,
  ],
})
export class FileUploaderModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes(
      {
        path: 'api/images/profile-upload',
        method: RequestMethod.POST,
      },
      {
        path: 'api/images/campaign/upload-product-image',
        method: RequestMethod.POST,
      },
      {
        path: '/api/images/company-logo-upload',
        method: RequestMethod.POST,
      },
      {
        path: 'api/images/campaign/upload-product-images',
        method: RequestMethod.POST,
      },
    );
  }
}
