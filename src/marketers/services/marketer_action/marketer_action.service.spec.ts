import { Test, TestingModule } from '@nestjs/testing';
import { MarketerActionService } from './marketer_action.service';

describe('MarketerActionService', () => {
  let service: MarketerActionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MarketerActionService],
    }).compile();

    service = module.get<MarketerActionService>(MarketerActionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
