import { Module } from '@nestjs/common';
import { InstagramService } from './services/instagram/instagram.service';
import { YoutubeService } from './services/youtube/youtube.service';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [ScheduleModule.forRoot()],
  providers: [InstagramService, YoutubeService],
})
export class SocialScheduleModule {}
