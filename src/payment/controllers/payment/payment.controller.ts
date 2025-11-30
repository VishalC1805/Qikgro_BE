import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response, Request } from 'express';
const Razorpay = require('razorpay');
import razorpay from 'src/utils/razorpay.config';
import * as crypto from 'crypto';
import { SubscriptionDataDto } from 'src/payment/dtos/subscriptionData.sto';
import { PaymentService } from 'src/payment/services/payment/payment.service';
import { MarketerGuard } from 'src/utils/guard/marketer.guard';
import { TransactionDirection } from 'src/typeorm/payment/transaction.entity';

@Controller('api/payment')
export class PaymentController {
  private count = 0;
  constructor(private readonly razorpayService: PaymentService) {}

  @Post('create-order')
  async createOrder(@Req() req: Request, @Res() res: Response) {
    try {
      const options = {
        amount: 50000,
        currency: 'INR',
        receipt: 'receipt_order_74394',
      };
      console.log('data2');
      const order = await razorpay.orders.create(options);
      console.log('data3', order);
      if (!order) {
        return res.status(500).send('Some error occured');
      } else {
        res.json(order);
      }
    } catch (error) {
      console.log(error);
      res.status(400).send(error);
    }
  }

  @Post('subscription')
  @UseGuards(MarketerGuard)
  async createSubscriptions(
    @Req() req: Request,
    @Res() res: Response,
    @Body() subscriptionData: SubscriptionDataDto,
  ) {
    try {
      console.log('data');
      const marketerUser_id = req['id'];
      if (marketerUser_id) {
        const user = await this.razorpayService.findMarketerByUserId(
          marketerUser_id,
        );
        const options = {
          plan_id: subscriptionData.plan_id,
          customer_notify: true,
          quantity: 1,
          total_count: 12,
          addons: [],
          notes: {
            name: `${user.first_name} ${user.last_name ? user.last_name : ''}`,
            email: user.email,
          },
        };
        console.log('before subs');
        const subscription = await razorpay.subscriptions.create(options);
        console.log('after subs', subscription);
        if (!subscription) return res.status(500).send('Some error occured');
        res.json(subscription);
        console.log('After subscription');
      } else {
        res.status(401).send({ message: 'login marketer not found' });
      }
    } catch (error) {
      console.log(error);
      res.status(400).send(error);
    }
  }

  @Post('/verification')
  @UseGuards(MarketerGuard)
  async PaymentVerification(
    @Req() req: Request,
    @Res() res: Response,
    @Body()
    subscriptionsVerification: {
      razorpayPaymentId: string;
      razorpaySubscriptionId: string;
      razorpaySignature: string;
      razorpayPlanId: string;
    },
  ) {
    try {
      const userId = req['id'];
      const {
        razorpayPaymentId,
        razorpaySubscriptionId,
        razorpaySignature,
        razorpayPlanId,
      } = subscriptionsVerification;
      const shasum = crypto.createHmac(
        'sha256',
        process.env.RAZOR_PAY_SECRET_KEY,
      );
      shasum.update(`${razorpayPaymentId}|${razorpaySubscriptionId}`);
      const digest = shasum.digest('hex');
      console.log('digest', digest);
      if (digest !== razorpaySignature) {
        return res.status(400).json({ msg: 'Transaction not legit!' });
      } else {
        const data = await this.razorpayService.findMarketerActionUsageId(1);
        console.log(1);
        await this.razorpayService.createTransactionAndSubScription(
          userId,
          razorpayPaymentId,
          razorpaySubscriptionId,
          razorpaySignature,
        );
        if (data) {
          console.log('chale');
          await this.razorpayService.activeMarketerSubscriptionPlan(
            razorpayPlanId,
            userId,
            data.id,
          );
        } else {
          await this.razorpayService.createNewMarketerSubscriptionPlan(
            razorpayPlanId,
            userId,
          );
        }

        // await this.razorpayService.createTransaction(
        //   razorpayPaymentId,
        //   razorpaySignature,
        //   'subscription',`
        //   TransactionDirection.SENT,
        //   userId,
        // );
        res.json({
          msg: 'success',
          paymentId: razorpayPaymentId,
        });
      }
    } catch (error) {
      console.log(error);
    }
  }

  @Post('capture-payment')
  async capturePayment(
    @Req() req: Request,
    @Res() res: Response,
    @Body('paymentId') paymentId: string,
    @Body('amount') amount: number,
  ) {
    if (!paymentId || !amount) {
      throw new HttpException('Invalid input', HttpStatus.BAD_REQUEST);
    }
    try {
      const result = await this.razorpayService.capturePayment(
        paymentId,
        amount,
      );
      return result;
    } catch (error) {
      throw new HttpException(
        `Failed to capture payment: ${error.message}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Post('payment_details')
  async getPaymentDetails(
    @Req() req: Request,
    @Res() res: Response,
    @Body('paymentId') paymentId: string,
  ) {
    try {
      const PaymentDetails = await this.razorpayService.fetchPaymentDetails(
        paymentId,
      );
      res.status(200).send(PaymentDetails);
    } catch (error) {
      throw new HttpException(
        `Failed to get payment details: ${error.message}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Post('invoice')
  async getInvoice(
    @Req() req: Request,
    @Res() res: Response,
    @Body('invoice_id') invoice_id: string,
  ) {
    try {
      const PaymentDetails = await this.razorpayService.fetchInvoiceDetails(
        invoice_id,
      );
      res.status(200).send(PaymentDetails);
    } catch (error) {
      throw new HttpException(
        `Failed to get invoice: ${error.message}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Post('transaction')
  async createTransaction(
    @Req() req: Request,
    @Res() res: Response,
    @Body('paymentId') paymentId: string,
  ) {
    try {
      // const user_id = req['id'];
      const user_id = 1;
      const PaymentDetails = await this.razorpayService.createTransaction(
        paymentId,
        'signature',
        'subscription',
        TransactionDirection.SENT,
        user_id,
      );
      res.status(200).send(PaymentDetails);
    } catch (error) {
      throw new HttpException(
        `Failed to get payment details: ${error.message}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Post('/webhook')
  async handleRazorpayWebhook(@Req() req: Request, @Res() res: Response) {
    const payload = req.body;
    const razorpaySignature = req.headers['x-razorpay-signature'] as string;
    const secret = process.env.RAZORPAY_KEY_SECRET_WEBHOOK;

    if (!this.verifyRazorpaySignature(payload, razorpaySignature, secret)) {
      throw new HttpException(
        'Error processing webhook',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
    switch (payload.event) {
      case 'payment.authorized':
        console.log('Payment Authorized:', payload);
        break;
      case 'payment.failed':
        console.log('Payment Failed:', payload);
        break;
      case 'subscription.charged':
        console.log('Subscription Charged:', payload);
        break;
      default:
        console.log('Unhandled event:', payload.event);
        break;
    }
    res.status(HttpStatus.OK).json({ status: 'success' });
  }

  private verifyRazorpaySignature(
    payload: any,
    razorpaySignature: string,
    secret: string,
  ): boolean {
    console.log('count: ', this.count);

    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    console.log(`${hours}:${minutes}:${seconds}`);

    this.count++;
    const generatedSignature = crypto
      .createHmac('sha256', secret)
      .update(JSON.stringify(payload))
      .digest('hex');
    return generatedSignature === razorpaySignature;
  }
}
