import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateNewNotificationDto } from 'src/admin/dtos/notification.dto';
import { ImagesPicture } from 'src/typeorm/imagesPicture.entity';
import { Influencer } from 'src/typeorm/influencer/influencer.entity';
import {
  NotificationMessage,
  NotificationStatus,
} from 'src/typeorm/notification.entity';
import { User } from 'src/typeorm/user.entity';
import { Repository } from 'typeorm';

interface Notification {
  id: number;
  message: string;
  recipientId: string;
}
@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(NotificationMessage)
    private readonly notificationRepository: Repository<NotificationMessage>,
  ) {}
  private notifications: Notification[] = [];
  private idCounter = 1;

  createNotification(message: string, recipientId: string): Notification {
    const newNotification = {
      id: this.idCounter++,
      message: `${this.idCounter}${message}`,
      recipientId,
    };
    this.notifications.push(newNotification);
    return newNotification;
  }

  async createNewSingleInfluencerNotification(
    notificationBy: string,
    notificationHeading: string,
    notificationDescription: string,
    notificationImage_id: ImagesPicture,
    notificationForUser: User,
  ) {
    const createNotificationMessage = this.notificationRepository.create({
      notificationBy,
      notificationHeading,
      notificationDescription,
      notificationPicture: notificationImage_id,
      notificationFor: [notificationForUser],
    });
    return await this.notificationRepository.save(createNotificationMessage);
  }

  async getUnreadNotificationCountForUser(user_id: number) {
    const count = await this.notificationRepository
      .createQueryBuilder('notification')
      .leftJoinAndSelect('notification.notificationFor', 'user')
      .where('user.id = :user_id', { user_id })
      .andWhere('notification.is_read = :is_read', { is_read: false })
      .getCount();
    return count;
  }

  async getAllNotificationByUserId(user_id: number) {
    const notificationData = await this.notificationRepository
      .createQueryBuilder('notification')
      .leftJoinAndSelect('notification.notificationFor', 'user')
      .leftJoinAndSelect(
        'notification.notificationPicture',
        'notificationPicture',
      )
      .where('user.id =:user_id', { user_id })
      .orderBy('notification.created_at', 'DESC')
      // .select([
      //   'notification.id',
      //   'notification.is_read',
      //   'notification.created_at',
      //   'notification.notificationBy',
      //   'notification.notificationStatus',
      //   'notification.notificationHeading',
      //   'notification.notificationDescription',
      //   'user.id',
      //   'notificationPicture.id',
      //   'notificationPicture.img_name',
      //   'notificationPicture.img_url',
      //   'notificationPicture.is_active',
      // ])
      .getMany();
    console.log(notificationData);
    return notificationData;
  }

  async createBroadcastNotification(
    createNewNotificationDto: CreateNewNotificationDto,
    allInfluencer: User[],
    notificationBy: string,
  ) {
    const createdBroadcastNotification = this.notificationRepository.create({
      notificationStatus: NotificationStatus.INFO,
      notificationBy: notificationBy,
      notificationHeading: createNewNotificationDto.heading,
      notificationDescription: createNewNotificationDto.description,
      notificationPicture: {
        id: createNewNotificationDto.pictureId,
      },
      notificationFor: allInfluencer,
    });
    const savedBroadCastNotification = await this.notificationRepository.save(
      createdBroadcastNotification,
    );
    return savedBroadCastNotification;
  }

  // getAllNotifications(): Notification[] {
  //   return this.notifications;
  // }

  // getNotificationById(id: number): Notification {
  //   return this.notifications.find((notification) => notification.id === id);
  // }
}
