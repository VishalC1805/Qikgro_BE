import { Controller, Get } from '@nestjs/common';
import { GmailService } from 'src/google-auth/services/gmail/gmail.service';
@Controller('api/mailing')
export class GmailController {
  constructor(readonly mailingService: GmailService) {}
  @Get('/send-mail')
  public sendMail() {
    this.mailingService.sendMail('312687', 'John');
  }
}
