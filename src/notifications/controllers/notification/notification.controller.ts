import { Controller, Get, Inject, Req, Res, UseGuards } from '@nestjs/common';
import { Response, Request } from 'express';
import { NotificationService } from 'src/notifications/services/notification/notification.service';

@Controller('api/notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get('/')
  async getAllNotifications(@Req() req: Request, @Res() res: Response) {
    try {
      const user_id = req['id'];
      console.log('userId', user_id);
      const getAllNotifications =
        await this.notificationService.getAllNotificationByUserId(user_id);
      res.status(200).send(getAllNotifications);
    } catch (error) {
      const message = error.message || 'internal server error';
      const status = error.status || 500;
      res.status(status).send({ message: message });
    }
  }
  

  // @Get('/:id')
  // async openNotification(@Req() req: Request, @Res() res: Response) {
  //   try {
  //     const user_id = req['id'];
  //     await this.notificationService;
  //   } catch (error) {}
  // }
}
