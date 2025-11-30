import { Test, TestingModule } from '@nestjs/testing';
import { FileGetUrlController } from './file-get-url.controller';

describe('FileGetUrlController', () => {
  let controller: FileGetUrlController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FileGetUrlController],
    }).compile();

    controller = module.get<FileGetUrlController>(FileGetUrlController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
