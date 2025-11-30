import {
  Module,
  ClassSerializerInterceptor,
  NestModule,
  MiddlewareConsumer,
  RequestMethod,
} from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InfluencersModule } from './influencers/influencers.module';
import { ConfigModule } from '@nestjs/config';
import { join } from 'path';
import { APP_INTERCEPTOR } from '@nestjs/core';
import * as cors from 'cors';
import { MailingModule } from './utils/mailing/mailing.module';
import { MailerModule } from '@nestjs-modules/mailer';
import { User } from './typeorm/user.entity';
import { JwtModule } from '@nestjs/jwt';
import { JwtSignOptions } from '@nestjs/jwt';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { UsersModule } from './users/users.module';
import { GoogleAuthModule } from './google-auth/google-auth.module';
import {
  MarketersActionUsageModule,
  MarketersModule,
} from './marketers/marketers.module';
import { SocialAuthModule } from './social-auth/social-auth.module';
import { AdminModule } from './admin/admin.module';
import { FileUploaderModule } from './file-uploader/file-uploader.module';
import { SocialScheduleModule } from './social_schedule/social_schedule.module';
import { NotificationMessage } from './typeorm/notification.entity';
import { NotificationController } from './notifications/controllers/notification/notification.controller';
import { NotificationService } from './notifications/services/notification/notification.service';
import { AuthMiddleware } from './utils/middlewares/auth-middleware/auth-middleware.middleware';
import { PaymentModule } from './payment/payment.module';

@Module({
  imports: [
    GoogleAuthModule,
    UsersModule,
    InfluencersModule,
    MailingModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forFeature([User, NotificationMessage]),
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: process.env.JWT_SECRET,
        signOptions: {
          expiresIn: Number(process.env.JWT_EXPIRES_IN),
        } as JwtSignOptions,
      }),
    }),
    MailerModule.forRoot({
      transport: 'smtps://user@domain.com:pass@smtp.domain.com',
      defaults: {
        from: '"No Reply" <noreply@example.com>',
      },
      template: {
        dir: process.cwd() + '/templates/',
        adapter: new HandlebarsAdapter(),
        options: {
          strict: true,
        },
      },
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async () => ({
        type: 'mysql',
        host: process.env.DATABASE_HOST,
        port: parseInt(process.env.DATABASE_PORT, 10),
        username: process.env.DATABASE_USERNAME,
        password: process.env.DATABASE_PASSWORD,
        database: process.env.DATABASE_NAME,
        entities: [join(__dirname, '**/*.entity{.ts,.js}')],
        synchronize: process.env.DATABASE_SYNCHRONIZE === 'true',
        migrations: [join(__dirname, '**/*.migration{.ts,.js}')],
      }),
    }),
    ConfigModule.forRoot(),
    MarketersModule,
    MarketersActionUsageModule,
    InfluencersModule,
    SocialAuthModule,
    AdminModule,
    FileUploaderModule,
    SocialScheduleModule,
    PaymentModule,
  ],

  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: ClassSerializerInterceptor,
    },
    NotificationService,
  ],

  controllers: [NotificationController],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(
        cors({
          origin: process.env.FRONTEND_ENDPOINT,
          methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
          allowedHeaders: 'Content-Type, Authorization',
        }),
      )
      .forRoutes('*');
    consumer.apply(AuthMiddleware).forRoutes({
      path: '/api/notifications',
      method: RequestMethod.GET,
    });
  }
}
