import { IsEnum, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength } from 'class-validator';
import { AssetOperationalStatus } from '../../common/enum/AssetOperationalStatus.enum.js';

export class CreateAssetDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  name: string;
  
  @IsInt()
  categoryId: number;

  @IsInt()
  sectorId: number;

  @IsEnum(AssetOperationalStatus)
  operationalStatus: AssetOperationalStatus;

  @IsString()
  @MaxLength(250)
  @IsOptional()
  description: string;
}
