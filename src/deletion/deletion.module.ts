import { Module } from '@nestjs/common';
import { DeletionService } from './deletion.service.js';
import { DeletionController } from './deletion.controller.js';
import { SectorsModule } from '../sectors/sectors.module.js';
import { AssetsModule } from '../assets/assets.module.js';
import { CategoriesModule } from '../categories/categories.module.js';

@Module({
  imports: [AssetsModule, CategoriesModule, SectorsModule],
  controllers: [DeletionController],
  providers: [DeletionService],
})
export class DeletionModule {}
