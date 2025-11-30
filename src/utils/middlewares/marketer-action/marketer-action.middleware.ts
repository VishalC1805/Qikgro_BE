import {
  Inject,
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { MarketerActionUsageService } from 'src/marketers/services/marketer_action/marketer_action.service';

const routeObject = {
  // '^/api/marketers$': 'save_influencer_into_bucket_count',
  '^/api/marketers/influencer-marketplace$': 'searches',
  '^/api/marketers/save-influencer/\\d+$': 'save_influencer_into_bucket_count',
  '^/api/marketers/influencer/\\d+$': 'influencer_reports',
  '^/api/marketers/influencer/contact/\\d+$': 'influencer_contactDetails',
  '^/api/marketers/influencer-profile/\\d+$': 'influencer_basic_profile',
};

@Injectable()
export class MarketerActionMiddleware implements NestMiddleware {
  constructor(
    @Inject('MARKETER_ACTION_USAGE_SERVICES')
    private readonly marketerActionUsageService: MarketerActionUsageService,
  ) {}

  async use(req: Request, res: Response, next: () => void) {
    const user_id = req['id'];
    const url = req.originalUrl;

    let matchedAction: string | null = null;
    for (const [pattern, action] of Object.entries(routeObject)) {
      const regex = new RegExp(pattern);
      if (regex.test(url)) {
        matchedAction = action;
        break;
      }
    }
    if (!matchedAction) {
      return next();
    }
    try {
      await this.marketerActionUsageService.getMarketerActionScoreAndUpdate(
        user_id,
        matchedAction,
      );
    } catch (error: any) {
      throw new UnauthorizedException(error.message);
    }
    next();
  }
}
