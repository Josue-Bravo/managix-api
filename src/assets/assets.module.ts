import { Module } from '@nestjs/common';
import { AssetsService } from './assets.service.js';
import { AssetsController } from './assets.controller.js';
import { CategoriesModule } from '../categories/categories.module.js';
import { SectorsModule } from '../sectors/sectors.module.js';

@Module({
  imports: [CategoriesModule, SectorsModule],
  controllers: [AssetsController],
  providers: [AssetsService],
  exports: [AssetsService],
})
export class AssetsModule {}
