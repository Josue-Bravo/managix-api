import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';
import { OperationalResult } from '../common/interfaces/OperationarResult.interface.js';
import { Category } from './entities/category.entity.js';

@Injectable()
export class CategoriesService {
  private categories = [{ id: 1, name: 'None' }];
  private nextId = 1;

  create(createCategoryDto: CreateCategoryDto): OperationalResult<Category> {
    if (!createCategoryDto) {
      throw new BadRequestException(
        'Não foi possível criar a categoria. Dados inválidos.',
      );
    }

    if (!createCategoryDto.name || createCategoryDto.name.trim() === '') {
      throw new BadRequestException(
        'Não foi possível criar a categoria. Nome inválido.',
      );
    }

    if (
      this.categories.some(
        (c) =>
          c.name.toLowerCase() === createCategoryDto.name.trim().toLowerCase(),
      )
    ) {
      throw new BadRequestException(
        `Não foi possível criar a categoria. Nome "${createCategoryDto.name}" já existe.`,
      );
    }

    const newCategory = {
      id: ++this.nextId,
      name: createCategoryDto.name.trim(),
    };

    this.categories.push(newCategory);
    return {
      success: true,
      message: 'Categoria criada com sucesso.',
      data: newCategory,
    };
  }

  findAll(): OperationalResult<Category[]> {
    return {
      success: true,
      data: [...this.categories],
    };
  }

  findOne(id: number): OperationalResult<Category> {
    const category = this.categories.find((e) => e.id === id);

    if (!category) {
      throw new NotFoundException(`Categoria com id ${id} não encontrada`);
    }

    return {
      success: true,
      data: { ...category },
    };
  }

  update(
    id: number,
    updateCategoryDto: UpdateCategoryDto,
  ): OperationalResult<Category> {
    const target = this.findOne(id).data;
    const targetIndex = this.categories.findIndex((e) => e.id === id);

    if (!target) {
      throw new NotFoundException(
        'Não foi possivel encontrar a categoria. Id inválido',
      );
    }

    const updatedCategory = {
      ...target,
    };

    if (updateCategoryDto.name !== undefined) {
      if (updateCategoryDto.name.trim() === '') {
        throw new BadRequestException('Nome inválido');
      }

      updatedCategory.name = updateCategoryDto.name;
    }

    this.categories[targetIndex] = updatedCategory;

    return {
      success: true,
      data: { ...updatedCategory },
    };
  }

  remove(id: number): OperationalResult<void> {
    if (id === 1) {
      throw new ForbiddenException('Ação não autorizada');
    }

    this.findOne(id);

    const targetIndex = this.categories.findIndex((e) => e.id === id);
    this.categories.splice(targetIndex, 1);

    return {
      success: true,
      message: 'Categoria removida com sucesso.',
    };
  }
}
