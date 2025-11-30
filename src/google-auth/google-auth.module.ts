import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { GoogleAuthController } from './controllers/google-auth/google-auth.controller';
import { GoogleAuthService } from './services/google-auth/google-auth.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Youtube_auth } from 'src/typeorm/platforms/youtube/youtube_auth.entity';
import { AuthMiddleware } from 'src/utils/middlewares/auth-middleware/auth-middleware.middleware';
import { Youtube_channel_details } from 'src/typeorm/platforms/youtube/youtube_channels.entity';
import { GmailController } from './controllers/gmail/gmail.controller';
import { GmailService } from './services/gmail/gmail.service';
import { Influencer } from 'src/typeorm/influencer/influencer.entity';
import { Youtube_video } from 'src/typeorm/platforms/youtube/youtube_videos.entity';
import { YoutubeChannelDemography } from 'src/typeorm/platforms/youtube/youtubeChannelsDeography.entity';
import { YoutubeChannelGeographyDemography } from 'src/typeorm/platforms/youtube/youtubeChannelGeoDemography.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Youtube_auth,
      Youtube_channel_details,
      Influencer,
      Youtube_video,
      YoutubeChannelGeographyDemography,
      YoutubeChannelDemography,
    ]),
  ],
  controllers: [GoogleAuthController, GmailController],
  providers: [
    {
      provide: 'GOOGLE_AUTH_SERVICE',
      useClass: GoogleAuthService,
    },
    GmailService,
    ConfigService,
  ],
})
export class GoogleAuthModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes(
      {
        path: 'api/google-auth/youtube-auth/authorization_code',
        method: RequestMethod.POST,
      },
      {
        path: 'api/google-auth/channel-profile',
        method: RequestMethod.GET,
      },
    );
  }
}
