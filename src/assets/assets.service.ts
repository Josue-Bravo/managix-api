import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Asset } from './entities/asset.entity.js';
import { OperationalResult } from '../common/interfaces/OperationarResult.interface.js';
import { CreateAssetDto } from './dto/create-asset.dto.js';
import { CategoriesService } from '../categories/categories.service.js';
import { SectorsService } from '../sectors/sectors.service.js';
import { UpdateAssetDto } from './dto/update-asset.dto.js';
import { AssetOperationalStatus } from '../common/enum/AssetOperationalStatus.enum.js';
import { AssetFiltersDto } from './dto/asset-filters.dto.js';

@Injectable()
export class AssetsService {
  constructor(
    private readonly categoriesService: CategoriesService,
    private readonly sectorsService: SectorsService,
  ) {}

  private assets: Asset[] = [
    {
      id: 1,
      name: 'Computador Dell Super AX',
      categoryId: 1,
      sectorId: 1,
      operationalStatus: AssetOperationalStatus.IN_USE,
      description: 'Computador Dell Super AX',
    },
  ];
  private nextId = 1;

  findAll(filters?: AssetFiltersDto): OperationalResult<Asset[]> {
    if (!filters || Object.keys(filters).length === 0) {
      return {
        success: true,
        data: [...this.assets],
      };
    }

    return {
      success: true,
      data: this.assets.filter((asset) => {
        return (
          (filters.name === undefined ||
            asset.name.toLowerCase().includes(filters.name.toLowerCase())) &&
          (filters.categoryId === undefined ||
            asset.categoryId === filters.categoryId) &&
          (filters.sectorId === undefined ||
            asset.sectorId === filters.sectorId) &&
          (filters.operationalStatus === undefined ||
            asset.operationalStatus === filters.operationalStatus)
        );
      }),
    };
  }

  findOne(id: number): OperationalResult<Asset> {
    const target = this.assets.find((e) => e.id === id);

    if (!target) {
      throw new NotFoundException(
        'Não foi possível encontrar um ativo. Id inválido.',
      );
    }

    return {
      success: true,
      data: { ...target },
    };
  }

  findByCategoryId(categoryId: number): OperationalResult<Asset[]> {
    this.categoriesService.findOne(categoryId);

    const assets = this.assets.filter((e) => e.categoryId === categoryId);

    return {
      success: true,
      data: [...assets],
    };
  }

  findBySectorId(sectorId: number): OperationalResult<Asset[]> {
    this.sectorsService.findOne(sectorId);

    const assets = this.assets.filter((e) => e.sectorId === sectorId);

    return {
      success: true,
      data: [...assets],
    };
  }

  create(createAssetDto: CreateAssetDto): OperationalResult<Asset> {
    if (!createAssetDto) {
      throw new BadRequestException(
        'Não foi possível criar o ativo. Dados inválidos.',
      );
    }

    if (!createAssetDto.name || createAssetDto.name.trim() === '') {
      throw new BadRequestException(
        'Não foi possível criar o ativo. Nome inválido',
      );
    }

    if (
      this.assets.some(
        (asset) =>
          createAssetDto.name.trim().toLowerCase() ===
          asset.name.trim().toLowerCase(),
      )
    ) {
      throw new ConflictException(
        `Não foi possível criar o ativo. Nome: "${createAssetDto.name}" já existente`,
      );
    }

    this.categoriesService.findOne(createAssetDto.categoryId);
    this.sectorsService.findOne(createAssetDto.sectorId);

    const newAsset = {
      id: ++this.nextId,
      ...createAssetDto,
      name: createAssetDto.name.trim(),
    };

    this.assets.push(newAsset);

    return {
      success: true,
      message: 'Ativo criado com sucesso!',
      data: { ...newAsset },
    };
  }

  update(id: number, updateAssetDto: UpdateAssetDto): OperationalResult<Asset> {
    const target = this.findOne(id).data;
    const targetIndex = this.assets.findIndex((asset) => asset.id === id);

    if (!target) {
      throw new NotFoundException(
        'Não foi possível localizar o ativo. Id inválido',
      );
    }

    const updatedAsset = {
      ...target,
    };

    if (updateAssetDto.name !== undefined) {
      if (updateAssetDto.name.trim() === '') {
        throw new BadRequestException('Nome inválido');
      }

      if (
        this.assets.some(
          (asset) =>
            asset.name.trim().toLowerCase() ===
              updateAssetDto.name?.trim().toLowerCase() && asset.id !== id,
        )
      ) {
        throw new ConflictException('Nome já existente');
      }
      updatedAsset.name = updateAssetDto.name.trim();
    }

    if (updateAssetDto.categoryId !== undefined) {
      this.categoriesService.findOne(updateAssetDto.categoryId);

      updatedAsset.categoryId = updateAssetDto.categoryId;
    }

    if (updateAssetDto.sectorId !== undefined) {
      this.sectorsService.findOne(updateAssetDto.sectorId);

      updatedAsset.sectorId = updateAssetDto.sectorId;
    }

    if (updateAssetDto.operationalStatus !== undefined) {
      updatedAsset.operationalStatus = updateAssetDto.operationalStatus;
    }

    if (updateAssetDto.description !== undefined) {
      if (updateAssetDto.description.trim() === '') {
        throw new BadRequestException(
          'Não é possível adicionar uma descrição vazia.',
        );
      }

      updatedAsset.description = updateAssetDto.description.trim();
    }

    this.assets[targetIndex] = updatedAsset;
    return {
      success: true,
      message: 'Ativo atualizado com sucesso!',
      data: { ...updatedAsset },
    };
  }

  remove(id: number): OperationalResult<void> {
    this.findOne(id);

    const targetIndex = this.assets.findIndex((asset) => asset.id === id);
    this.assets.splice(targetIndex, 1);

    return {
      success: true,
      message: 'Ativo removido com sucesso!',
    };
  }

  realocateAsset(
    categoryId: number,
    targetCategoryId: number,
  ): OperationalResult<void> {
    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      throw new BadRequestException('CategoryId inválido');
    }

    if (!Number.isInteger(targetCategoryId) || targetCategoryId <= 0) {
      throw new BadRequestException('TargetCategoryId inválido');
    }

    if (categoryId === targetCategoryId) {
      throw new BadRequestException(
        'Não é possível realocar ativos para a mesma categoria.',
      );
    }

    this.categoriesService.findOne(categoryId);
    this.categoriesService.findOne(targetCategoryId);

    const targetAssets = this.findByCategoryId(categoryId).data!.map(
      (asset) => ({ ...asset }),
    );

    if (targetAssets.length === 0) {
      return {
        success: true,
        message: 'Não há ativos para realocar.',
      };
    }

    targetAssets.forEach((asset) => {
      asset.categoryId = targetCategoryId;
    });

    const assetsById = new Map(targetAssets.map((asset) => [asset.id, asset]));

    let updatedCount = 0;

    const updatedAssets = this.assets.map((asset) => {
      const updatedAsset = assetsById.get(asset.id);

      if (updatedAsset === undefined) {
        return asset;
      }

      updatedCount++;
      return updatedAsset;
    });

    if (updatedCount !== targetAssets.length) {
      throw new NotFoundException(
        'Um ou mais ativos não foram encontrados. Operação cancelada.',
      );
    }

    this.assets = updatedAssets;

    return {
      success: true,
      message: 'Ativos realocados com sucesso!',
    };
  }
}
