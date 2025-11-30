import {
  WebSocketGateway,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { NotificationService } from './services/notification/notification.service';
import { NotificationResponse } from './dto/notification.dto';

@WebSocketGateway({
  cors: {
    // origin: process.env.FRONTEND_ENDPOINT,
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
})
export class NotificationsGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  private server: Server;
  private userSockets = new Map<string, Socket>();
  constructor(private readonly notificationsService: NotificationService) {}

  afterInit(server: Server) {
    this.server = server;
  }

  handleConnection(socket: Socket) {
    const userId = socket.handshake.query.userId as string;

    if (userId) {
      this.userSockets.set(userId, socket);
    }
  }

  handleDisconnect(socket: Socket) {
    this.userSockets.forEach((value, key) => {
      if (value === socket) {
        this.userSockets.delete(key);
      }
    });
  }

  async sendNotificationToUser(
    @MessageBody() body: { message: string; recipientId: string },
  ): Promise<{ event: string; notificationData: NotificationResponse }> {
    const notificationData = this.notificationsService.createNotification(
      body.message,
      body.recipientId,
    );
    const socket = this.userSockets.get(body.recipientId);
    if (socket) {
      socket.emit('notification', notificationData);
    }
    return { event: 'notification', notificationData };
  }
}
