import { Test, TestingModule } from '@nestjs/testing';
import { InstagramMethodsController } from './instagram_methods.controller';

describe('InstagramMethodsController', () => {
  let controller: InstagramMethodsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InstagramMethodsController],
    }).compile();

    controller = module.get<InstagramMethodsController>(InstagramMethodsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
