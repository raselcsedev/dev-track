
import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';

import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

import { CreateTagDto } from './dto/create-tag.dto.js';
import { UpdateTagDto } from './dto/update-tag.dto.js';

@Injectable()
export class TagsService {
  private readonly logger = new Logger(TagsService.name);

  constructor(private readonly prisma: PrismaService) {}

  // GET /tags
  async findAll(userId: number) {
    return this.prisma.tag.findMany({
      where: { userId },
      include: {
        _count: {
          select: { tasks: true },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  // GET /tags/:id
  async findOne(userId: number, id: number) {
    const tag = await this.prisma.tag.findFirst({
      where: {
        id,
        userId,
      },
      include: {
        _count: {
          select: { tasks: true },
        },
      },
    });

    if (!tag) {
      throw new NotFoundException(`Tag with ID ${id} not found`);
    }

    return tag;
  }

  // POST /tags
  async create(userId: number, createTagDto: CreateTagDto) {
    try {
      const tag = await this.prisma.tag.create({
        data: {
          name: createTagDto.name.trim(),
          color: createTagDto.color,
          userId,
        },
      });

      this.logger.log(`Tag created successfully. Tag ID: ${tag.id}`);

      return tag;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'A tag with this name already exists',
        );
      }

      throw error;
    }
  }

  // PATCH /tags/:id
  async update(
    userId: number,
    id: number,
    updateTagDto: UpdateTagDto,
  ) {
    const data: Prisma.TagUpdateManyMutationInput = {
      ...(updateTagDto.name !== undefined
        ? { name: updateTagDto.name.trim() }
        : {}),
      ...(updateTagDto.color !== undefined
        ? { color: updateTagDto.color }
        : {}),
    };

    try {
      const result = await this.prisma.tag.updateMany({
        where: {
          id,
          userId,
        },
        data,
      });

      if (result.count === 0) {
        throw new NotFoundException(`Tag with ID ${id} not found`);
      }

      const updatedTag = await this.findOne(userId, id);

      this.logger.log(`Tag updated successfully. Tag ID: ${id}`);

      return updatedTag;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'A tag with this name already exists',
        );
      }

      throw error;
    }
  }

  // DELETE /tags/:id
  async remove(userId: number, id: number) {
    const tag = await this.findOne(userId, id);

    await this.prisma.tag.deleteMany({
      where: {
        id,
        userId,
      },
    });

    this.logger.log(`Tag deleted successfully. Tag ID: ${id}`);

    return {
      message: 'Tag deleted successfully',
      data: tag,
    };
  }
}

