import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { PaymentController } from './controllers/payment/payment.controller';
import { PaymentService } from './services/payment/payment.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/typeorm/user.entity';
import { AuthMiddleware } from 'src/utils/middlewares/auth-middleware/auth-middleware.middleware';
import { MarketerActionsUsage } from 'src/typeorm/marketer/marketerActionsUsage.entity';
import { Transactions } from 'src/typeorm/payment/transaction.entity';
import { SubscriptionPaymentDetails } from 'src/typeorm/payment/paymentSubscribe.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      MarketerActionsUsage,
      Transactions,
      SubscriptionPaymentDetails,
    ]),
  ],
  controllers: [PaymentController],
  providers: [PaymentService],
})
export class PaymentModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes(
      {
        path: 'api/payment/subscription',
        method: RequestMethod.POST,
      },
      {
        path: 'api/payment/verification',
        method: RequestMethod.POST,
      },
    );
  }
}
