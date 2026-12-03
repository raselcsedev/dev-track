
import { OmitType, PartialType } from '@nestjs/mapped-types';
import {
  IsInt,
  IsOptional,
  Min,
} from 'class-validator';
import { CreateProjectDto } from './create-project.dto.js';

export class UpdateProjectDto extends PartialType(
  OmitType(CreateProjectDto, ['goalId'] as const),
) {
  @IsOptional()
  @IsInt()
  @Min(1)
  goalId?: number | null;
}
