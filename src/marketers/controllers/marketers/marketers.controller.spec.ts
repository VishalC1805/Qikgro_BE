import { Test, TestingModule } from '@nestjs/testing';
import { MarketersController } from './marketers.controller';

describe('MarketersController', () => {
  let controller: MarketersController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MarketersController],
    }).compile();

    controller = module.get<MarketersController>(MarketersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
