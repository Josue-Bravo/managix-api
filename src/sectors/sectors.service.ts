import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateSectorDto } from './dto/create-sector.dto.js';
import { UpdateSectorDto } from './dto/update-sector.dto.js';
import { OperationalResult } from '../common/interfaces/OperationarResult.interface.js';
import { Sector } from './entities/sector.entity.js';

@Injectable()
export class SectorsService {
  private sectors = [{ id: 1, name: 'Estoque' }];
  private nextId = 1;

  create(createSectorDto: CreateSectorDto): OperationalResult<Sector> {
    if (!createSectorDto) {
      throw new BadRequestException(
        'Não foi possível criar o setor. Dados inválidos.',
      );
    }

    if (!createSectorDto.name || createSectorDto.name.trim() === '') {
      throw new BadRequestException(
        'Não foi possível criar o setor. Nome inválido.',
      );
    }

    if (
      this.sectors.some(
        (c) =>
          c.name.toLowerCase() === createSectorDto.name.trim().toLowerCase(),
      )
    ) {
      throw new BadRequestException(
        `Não foi possível criar o setor. Nome "${createSectorDto.name}" já existe.`,
      );
    }

    const newSector = {
      id: ++this.nextId,
      name: createSectorDto.name.trim(),
    };

    this.sectors.push(newSector);
    return {
      success: true,
      message: 'Setor criado com sucesso.',
      data: newSector,
    };
  }

  findAll(): OperationalResult<Sector[]> {
    return {
      success: true,
      data: [...this.sectors],
    };
  }

  findOne(id: number): OperationalResult<Sector> {
    const target = this.sectors.find((e) => e.id === id);

    if (!target) {
      throw new NotFoundException(
        'Não foi possível encontrar o setor. Id inválido',
      );
    }

    return {
      success: true,
      data: { ...target },
    };
  }

  update(
    id: number,
    updateSectorDto: UpdateSectorDto,
  ): OperationalResult<Sector> {
    const target = this.findOne(id).data;
    const targetIndex = this.sectors.findIndex((e) => e.id === id);

    if (!target) {
      throw new NotFoundException(
        'Não foi possivel encontrar o setor. Id inválido',
      );
    }

    const updatedSector = {
      ...target,
    };

    if (updateSectorDto.name !== undefined) {
      if (updateSectorDto.name.trim() === '') {
        throw new BadRequestException('Nome inválido');
      }

      updatedSector.name = updateSectorDto.name;
    }

    this.sectors[targetIndex] = updatedSector;

    return {
      success: true,
      data: { ...updatedSector },
    };
  }

  remove(id: number): OperationalResult<void> {
    if (id === 1) {
      throw new ForbiddenException('Ação não autorizada');
    }

    this.findOne(id);

    const targetIndex = this.sectors.findIndex((e) => e.id === id);
    this.sectors.splice(targetIndex, 1);

    return {
      success: true,
      message: 'Setor removido com sucesso.',
    };
  }
}
