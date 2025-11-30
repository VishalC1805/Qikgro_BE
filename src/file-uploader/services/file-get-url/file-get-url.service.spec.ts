import { Test, TestingModule } from '@nestjs/testing';
import { FileGetUrlService } from './file-get-url.service';

describe('FileGetUrlService', () => {
  let service: FileGetUrlService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FileGetUrlService],
    }).compile();

    service = module.get<FileGetUrlService>(FileGetUrlService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
