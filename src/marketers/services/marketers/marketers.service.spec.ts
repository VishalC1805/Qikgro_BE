import { Test, TestingModule } from '@nestjs/testing';
import { MarketersService } from './marketers.service';

describe('MarketersService', () => {
  let service: MarketersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MarketersService],
    }).compile();

    service = module.get<MarketersService>(MarketersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
