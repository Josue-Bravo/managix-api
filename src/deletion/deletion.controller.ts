import { Controller, Delete, Param, ParseIntPipe } from '@nestjs/common';
import { DeletionService } from './deletion.service.js';

@Controller()
export class DeletionController {
  constructor(private readonly deletionService: DeletionService) {}

  @Delete('categories/:id')
  deleteCategory(@Param('id', ParseIntPipe) id: number) {
    return this.deletionService.deleteCategory(id);
  }

  @Delete('sectors/:id')
  deleteSector(@Param('id', ParseIntPipe) id: number) {
    return this.deletionService.deleteSector(id);
  }
}
