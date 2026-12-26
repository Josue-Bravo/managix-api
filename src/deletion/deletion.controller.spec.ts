import { Test, TestingModule } from '@nestjs/testing';
import { DeletionController } from './deletion.controller.js';
import { DeletionService } from './deletion.service.js';

describe('DeletionController', () => {
  let controller: DeletionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DeletionController],
      providers: [DeletionService],
    }).compile();

    controller = module.get<DeletionController>(DeletionController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
