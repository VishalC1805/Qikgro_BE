import { Controller, Get, Inject, Req, Res } from '@nestjs/common';
import { SocialProfileService } from 'src/influencers/services/social-profile/social-profile.service';
import { Response, Request } from 'express';
import { GoogleAuthService } from 'src/google-auth/services/google-auth/google-auth.service';

@Controller('api/social-profiles')
export class SocialProfilesController {
  constructor(
    @Inject('SOCIAL_PROFILE_SERVICE')
    private readonly socialProfileService: SocialProfileService,
    @Inject('GOOGLE_AUTH_SERVICE')
    private readonly googleAuthService: GoogleAuthService,
  ) {}

  @Get('/')
  async getAllInfluencer() {
    return this.socialProfileService.getInfluencer();
  }

  @Get('/youtube')
  async getUserProfileOfYoutubeChannel(
    @Req() req: Request,
    @Res() res: Response,
  ) {
    try {
      const user_id = req['id'];
      const influencer = await this.googleAuthService.findInfluencerByUserId(
        user_id,
      );

      const channelDetails =
        await this.socialProfileService.findChannelsDetailsByInfluencerId(
          influencer.id,
        );
      const videosDetails =
        await this.socialProfileService.findYoutubeVideoByChannelId(
          channelDetails.id,
          channelDetails.channel_id,
        );

      res.status(200).send({
        channel_details: channelDetails,
        videos: videosDetails,
      });
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'Internal Server Error';
      res.status(status).send({ message });
    }
  }
}
