
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { UpdateCommentDto } from './dto/update-comment.dto.js';

@Injectable()
export class CommentsService {
  constructor(private readonly prisma: PrismaService) {}

  // Validate task ownership
  private async validateTaskOwnership(
    taskId: number,
    userId: number,
  ) {
    const task = await this.prisma.task.findFirst({
      where: {
        id: taskId,
        userId,
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  // Create a comment
  async create(
    taskId: number,
    userId: number,
    createCommentDto: CreateCommentDto,
  ) {
    await this.validateTaskOwnership(taskId, userId);

    const content = createCommentDto.content.trim();

    if (!content) {
      throw new BadRequestException('Comment cannot be empty');
    }

    return this.prisma.comment.create({
      data: {
        content,
        taskId,
        userId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  // Get all comments of a task
  async findAll(taskId: number, userId: number) {
    await this.validateTaskOwnership(taskId, userId);

    return this.prisma.comment.findMany({
      where: {
        taskId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
  }

  // Update a comment
  async update(
    id: number,
    userId: number,
    updateCommentDto: UpdateCommentDto,
  ) {
    const existingComment = await this.prisma.comment.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!existingComment) {
      throw new NotFoundException('Comment not found');
    }

    const content = updateCommentDto.content?.trim();

    if (content !== undefined && !content) {
      throw new BadRequestException('Comment cannot be empty');
    }

    return this.prisma.comment.update({
      where: {
        id,
      },
      data: {
        ...(content !== undefined && { content }),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  // Delete a comment
  async remove(id: number, userId: number) {
    const existingComment = await this.prisma.comment.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!existingComment) {
      throw new NotFoundException('Comment not found');
    }

    return this.prisma.comment.delete({
      where: {
        id,
      },
    });
  }
}
