import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { AssetsService } from '../assets/assets.service.js';
import { CategoriesService } from '../categories/categories.service.js';
import { SectorsService } from '../sectors/sectors.service.js';
import { OperationalResult } from '../common/interfaces/OperationarResult.interface.js';

@Injectable()
export class DeletionService {
  constructor(
    private readonly assetsService: AssetsService,
    private readonly categoriesService: CategoriesService,
    private readonly sectorsService: SectorsService,
  ) {}

  deleteCategory(id: number): OperationalResult<void> {
    if (id === 1) {
      throw new BadRequestException(
        'Não é possível remover a categoria padrão.',
      );
    }

    this.categoriesService.findOne(id);
    this.assetsService.realocateAsset(id, 1);
    this.categoriesService.remove(id);

    return {
      success: true,
      message: 'Categoria removida com sucesso.',
    };
  }

  deleteSector(id: number): OperationalResult<void> {
    if (id === 1) {
      throw new BadRequestException('Não é possível remover o setor padrão.');
    }

    const sectorAssets = this.assetsService.findBySectorId(id).data!;

    if (sectorAssets.length > 0) {
      throw new ConflictException(
        'Não é possível remover o setor, pois existem ativos associados a ele.',
      );
    }

    this.sectorsService.remove(id);
    return {
      success: true,
      message: 'Setor removido com sucesso.',
    };
  }
}
