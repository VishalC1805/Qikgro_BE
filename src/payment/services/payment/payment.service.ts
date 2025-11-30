import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/typeorm/user.entity';
import { Repository } from 'typeorm';
import razorpay from 'src/utils/razorpay.config';
import { PlanDetails } from 'src/utils/seedData/subscribePlan';
import { subscriptionPlans } from 'src/typeorm/marketer/marketer.entity';
import { MarketerActionsUsage } from 'src/typeorm/marketer/marketerActionsUsage.entity';
import {
  TransactionDirection,
  Transactions,
} from 'src/typeorm/payment/transaction.entity';
import { SubscriptionPaymentDetails } from 'src/typeorm/payment/paymentSubscribe.entity';
@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(MarketerActionsUsage)
    private readonly marketerActionUsageRepository: Repository<MarketerActionsUsage>,
    @InjectRepository(Transactions)
    private readonly transactionsRepository: Repository<Transactions>,
    @InjectRepository(SubscriptionPaymentDetails)
    private readonly subscriptionPaymentDetailsRepository: Repository<SubscriptionPaymentDetails>,
  ) {}

  async capturePayment(paymentId: string, amount: number) {
    try {
      const captureResponse = await razorpay.payments.capture(
        paymentId,
        amount,
      );
      console.log('capture payment Response', captureResponse);
    } catch (error) {
      throw new HttpException('', HttpStatus.BAD_REQUEST);
    }
  }

  async fetchPaymentDetails(paymentId: string) {
    try {
      return await razorpay.payments.fetch(paymentId);
    } catch (error) {
      console.error('Error fetching payment details:', error);
    }
  }

  async fetchInvoiceDetails(invoiceId: string) {
    try {
      return await razorpay.invoices.fetch(invoiceId);
    } catch (error) {
      console.error('Error fetching invoice details:', error);
    }
  }

  async fetchSubscriptionDetails(subscription_id: string) {
    try {
      return await razorpay.subscriptions.fetch(subscription_id);
    } catch (error) {
      console.error('Error fetching invoice details:', error);
    }
  }

  async findMarketerByUserId(user_id: number) {
    const marketerUser = await this.userRepository
      .createQueryBuilder('user')
      .where('user.id =:user_id', { user_id })
      .select(['user.id', 'user.first_name', 'user.last_name', 'user.email'])
      .getOne();
    return marketerUser;
  }

  async createTransaction(
    razorpayPayment_id: string,
    razorpayPaymentSignature: string,
    transactionType: string,
    transactionDirection: TransactionDirection,
    user_id: number,
  ) {
    const paymentDetails = await this.fetchPaymentDetails(razorpayPayment_id);
    console.log('paymentDetails', paymentDetails);
    const {
      id,
      amount,
      status,
      order_id,
      invoice_id,
      currency,
      method,
      email,
      contact,
      token_id,
      created_at,
    } = paymentDetails;
    const createTransactionData = this.transactionsRepository.create({
      payment_id: id,
      payment_signature: razorpayPaymentSignature,
      amount,
      status,
      order_id,
      invoice_id,
      transactionType,
      currency,
      method,
      email,
      contactNumber: contact,
      token_id,
      transactionDirection,
      paymentCreated_at: created_at,
      user: { id: user_id },
    });
    await this.transactionsRepository.save(createTransactionData);
    return paymentDetails;
  }

  async activeMarketerSubscriptionPlan(
    planId: string,
    user_id: number,
    actions_id: number,
  ) {
    const plan = PlanDetails[planId];
    const {
      planName,
      searches,
      influencer_contactDetails,
      influencer_reports,
      save_influencer_into_bucket_count,
      influencer_basic_profile,
    } = plan;

    await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.marketer', 'marketer')
      .update('marketer')
      .set({
        active_plan: subscriptionPlans[planName],
      })
      .where('user.id =:user_id', { user_id })
      .execute();

    await this.marketerActionUsageRepository.update(
      { id: actions_id },
      {
        searches,
        influencer_contactDetails,
        influencer_reports,
        save_influencer_into_bucket_count,
        influencer_basic_profile,
      },
    );
  }

  async createNewMarketerSubscriptionPlan(planId: string, user_id: number) {
    const plan = PlanDetails[planId];
    const {
      planName,
      searches,
      influencer_contactDetails,
      influencer_reports,
      save_influencer_into_bucket_count,
      influencer_basic_profile,
    } = plan;
    const createMarketerPlanDetails = this.marketerActionUsageRepository.create(
      {
        searches,
        influencer_contactDetails,
        influencer_reports,
        save_influencer_into_bucket_count,
        influencer_basic_profile,
      },
    );
    const savedMarketerPlanDetails =
      await this.marketerActionUsageRepository.save(createMarketerPlanDetails);
    const user = await this.userRepository.findOne({
      where: { id: user_id },
      relations: ['marketer'],
    });

    if (user) {
      user.marketer.active_plan = subscriptionPlans[planName];
      user.marketer.action_usage = savedMarketerPlanDetails;
      await this.userRepository.save(user);
      return true;
    } else {
      return false;
    }
  }

  async findMarketerActionUsageId(user_id: number) {
    const marketerActionUsage = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.marketer', 'marketer')
      .leftJoinAndSelect('marketer.action_usage', 'action_usage')
      .where('user.id =:user_id', { user_id })
      .getOne();
    return marketerActionUsage.marketer.action_usage;
  }

  async createTransactionAndSubScription(
    user_id: number,
    paymentId: string,
    subscription_id: string,
    payment_signature: string,
  ) {
    const paymentDetails = await this.fetchPaymentDetails(paymentId);
    const subscribeDetails = await this.fetchSubscriptionDetails(
      subscription_id,
    );
    const {
      id: payment_id,
      amount,
      currency,
      status: paymentStatus,
      order_id,
      invoice_id,
      method,
      email,
      contact: contact_number,
      token_id,
      created_at,
    } = paymentDetails;

    const createPaymentTransaction = this.transactionsRepository.create({
      payment_id,
      payment_signature,
      amount,
      currency,
      status: paymentStatus,
      order_id,
      invoice_id,
      method,
      email,
      contactNumber: contact_number,
      token_id,
      transactionDirection: TransactionDirection.SENT,
      paymentCreated_at: created_at,
      user: { id: user_id },
    });

    await this.transactionsRepository.save(createPaymentTransaction);
    const {
      id,
      plan_id,
      status,
      current_start,
      current_end,
      charge_at,
      start_at,
      end_at,
      paid_count,
      short_url,
    } = subscribeDetails;
    const createSubscription = this.subscriptionPaymentDetailsRepository.create(
      {
        subscription_id: id,
        payment_id,
        plan_id,
        status,
        current_start,
        current_end,
        charge_at,
        subscription_start: start_at,
        subscription_end: end_at,
        paid_count,
        short_url,
        is_active: true,
        marketer: { user: { id: user_id } },
      },
    );
    await this.subscriptionPaymentDetailsRepository.save(createSubscription);
  }
}
