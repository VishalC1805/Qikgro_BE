import { Controller, Get, Inject, Res } from '@nestjs/common';
import { Response } from 'express';
import { InstagramMethodsService } from 'src/social-auth/services/instagram_methods/instagram_methods.service';

@Controller('instagram-methods')
export class InstagramMethodsController {
  //   constructor(
  //     @Inject('INSTAGRAM_METHOD_SERVICES')
  //     private readonly instagramMethodsService: InstagramMethodsService,
  //   ) {}

  @Get('/stories-all')
  async getAllStories(@Res() res: Response) {
    try {
      //   return await this.instagramMethodsService.getStories();
    } catch (error) {
      let status = error.status || 500;
      let message = error.message || 'Internal server error';
      res.status(status).send(message);
    }
  }
  // async fetchWeeklyProfileDataData(access_token) {
  //   const data;
  // }
}
