import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { CategoriesModule } from './categories/categories.module.js';
import { SectorsModule } from './sectors/sectors.module.js';
import { AssetsModule } from './assets/assets.module.js';
import { DeletionModule } from './deletion/deletion.module.js';


export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'managix-api',
    }),

    AssetsModule,
    CategoriesModule,
    SectorsModule,
    DeletionModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
