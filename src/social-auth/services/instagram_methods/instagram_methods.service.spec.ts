import { Test, TestingModule } from '@nestjs/testing';
import { InstagramMethodsService } from './instagram_methods.service';

describe('InstagramMethodsService', () => {
  let service: InstagramMethodsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [InstagramMethodsService],
    }).compile();

    service = module.get<InstagramMethodsService>(InstagramMethodsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
