import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { InstagramAuthController } from './controllers/instagram-auth/instagram-auth.controller';
import { InstagramAuthService } from './services/instagram-auth/instagram-auth.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InstagramBasic } from 'src/typeorm/platforms/instagram/instagramBasic.entity';
import { FacebookStrategy } from './facebook.strategy';
import { AuthMiddleware } from 'src/utils/middlewares/auth-middleware/auth-middleware.middleware';
import { InfluencersService } from 'src/influencers/services/influencers/influencers.service';
import { Instagram_auth } from 'src/typeorm/platforms/instagram/instagramAuth.entity';
import { Influencer } from 'src/typeorm/influencer/influencer.entity';
import { Geographic_location } from 'src/typeorm/geographic_location.entity';
import { InstagramMethodsController } from './controllers/instagram_methods/instagram_methods.controller';
import { InstagramMethodsService } from './services/instagram_methods/instagram_methods.service';
import { IgStory } from 'src/typeorm/platforms/instagram/media/story.entity';
import { IgMedia } from 'src/typeorm/platforms/instagram/media/igMedia.entity';
import { AudienceDemography } from 'src/typeorm/audience_demography.entity';
import { LocationDemography } from 'src/typeorm/audience_location_demography.entity';
import { CountryDemography } from 'src/typeorm/audience_countryDemography.entity';
import { InstagramProfileInsight } from 'src/typeorm/platforms/instagram/instagramProfileInsights.entity';
import { InstagramAccountDemographyInsights } from 'src/typeorm/platforms/instagram/instagramAudienceDemography.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      InstagramBasic,
      Instagram_auth,
      Influencer,
      IgStory,
      IgMedia,
      AudienceDemography,
      LocationDemography,
      CountryDemography,
      InstagramProfileInsight,
      InstagramAccountDemographyInsights,
    ]),
  ],
  controllers: [InstagramAuthController, InstagramMethodsController],
  providers: [
    FacebookStrategy,
    {
      provide: 'INSTAGRAM_AUTH_SERVICES',
      useClass: InstagramAuthService,
    },
    {
      provide: 'INSTAGRAM_METHOD_SERVICES',
      useClass: InstagramMethodsService,
    },
  ],
})
export class SocialAuthModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes({
      path: 'api/instagram-basic-auth/facebook/callbacks',
      method: RequestMethod.GET,
    });
  }
}
