import { IsString } from 'class-validator';

export interface NotificationResponse {
  id: number;
  message: string;
  recipientId: string;
}

export interface CreateNotificationDto {
  notificationBy: string;
  notificationHeading: string;
  notificationDescription: string;
  notificationImage_id: number;
  notificationForUser_Id: number;
}
