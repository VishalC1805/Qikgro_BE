import { HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { HttpStatusCode } from 'axios';
import { MarketerActionsUsage } from 'src/typeorm/marketer/marketerActionsUsage.entity';
import { Repository } from 'typeorm';

@Injectable()
export class MarketerActionUsageService {
  constructor(
    @InjectRepository(MarketerActionsUsage)
    private readonly marketerActionsUsageRepository: Repository<MarketerActionsUsage>,
  ) {}

  async getMarketerActionScoreAndUpdate(userId: number, actionType: string) {
    const actionData = await this.marketerActionsUsageRepository
      .createQueryBuilder('actionUsage')
      .leftJoinAndSelect('actionUsage.marketer', 'marketer')
      .leftJoinAndSelect('marketer.user', 'user')
      .where('user.id = :userId', { userId })
      .getOne();

    if (!actionData) {
      throw new NotFoundException(`Marketer actions usage not found`);
    }
    if (actionData[actionType] > 0) {
      actionData[actionType]--;
      await this.marketerActionsUsageRepository.save(actionData);
    } else {
      throw new HttpException(
        'You Have Reached Your Limit',
        HttpStatusCode.Unauthorized,
      );
    }
  }
}
