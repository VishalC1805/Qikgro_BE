import { Test, TestingModule } from '@nestjs/testing';
import { FileUploaderControllerController } from './file-uploader.controller';

describe('FileUploaderControllerController', () => {
  let controller: FileUploaderControllerController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FileUploaderControllerController],
    }).compile();

    controller = module.get<FileUploaderControllerController>(
      FileUploaderControllerController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
