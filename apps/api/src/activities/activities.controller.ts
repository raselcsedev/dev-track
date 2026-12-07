
import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  UseGuards,
} from '@nestjs/common';

import { ActivitiesService } from './activities.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';

@Controller('activities')
@UseGuards(JwtAuthGuard)
export class ActivitiesController {
  constructor(private readonly activitiesService: ActivitiesService) {}

  @Get('projects/:projectId')
  findAll(
    @Param('projectId', ParseIntPipe) projectId: number,
    @CurrentUser('userId') userId: number,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    return this.activitiesService.findAll(
      projectId,
      userId,
      Math.max(1, Number(page) || 1),
      Math.min(100, Math.max(1, Number(limit) || 10)),
    );
  }
}
