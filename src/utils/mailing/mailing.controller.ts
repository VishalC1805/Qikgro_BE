import { Controller, Get } from '@nestjs/common';
import { MailingService } from './mailing.service';

@Controller('api/mailing')
export class MailingController {
  constructor(readonly mailingService: MailingService) {}
  @Get('send')
  public sendMail() {
    this.mailingService.sendMail('dk@gmail.com', '543210');
  }
}
