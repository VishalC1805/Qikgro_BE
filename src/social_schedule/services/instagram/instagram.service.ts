import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';

@Injectable()
export class InstagramService {
  @Cron('0 0 1 * * *') // Cron expression to run every 10 seconds
  handleCron() {
    console.log('HELLOS');
  }
}
