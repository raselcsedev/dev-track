
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { AuthenticatedUser } from '../common/decorators/current-user.decorator.js';
import { PositiveIntPipe } from '../common/pipes/positive-int.pipe.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

import { CreateTagDto } from './dto/create-tag.dto.js';
import { UpdateTagDto } from './dto/update-tag.dto.js';
import { TagsService } from './tags.service.js';

@Controller('tags')
@UseGuards(JwtAuthGuard)
export class TagsController {
  constructor(private readonly tagsService: TagsService) {}

  // POST /tags
  @Post()
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() createTagDto: CreateTagDto,
  ) {
    return this.tagsService.create(user.userId, createTagDto);
  }

  // GET /tags
  @Get()
  findAll(@CurrentUser() user: AuthenticatedUser) {
    return this.tagsService.findAll(user.userId);
  }

  // GET /tags/:id
  @Get(':id')
  findOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseIntPipe, PositiveIntPipe) id: number,
  ) {
    return this.tagsService.findOne(user.userId, id);
  }

  // PATCH /tags/:id
  @Patch(':id')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseIntPipe, PositiveIntPipe) id: number,
    @Body() updateTagDto: UpdateTagDto,
  ) {
    return this.tagsService.update(user.userId, id, updateTagDto);
  }

  // DELETE /tags/:id
  @Delete(':id')
  remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseIntPipe, PositiveIntPipe) id: number,
  ) {
    return this.tagsService.remove(user.userId, id);
  }
}
