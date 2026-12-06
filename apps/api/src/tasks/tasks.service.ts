
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';
import { GetTasksQueryDto } from './dto/get-tasks-query.dto.js';
import { TaskStatus } from '../generated/prisma/client.js';

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  // Validate project and milestone ownership and relationship
  private async validateTaskRelations(
    userId: number,
    projectId?: number | null,
    milestoneId?: number | null,
  ): Promise<number | null> {
    let resolvedProjectId = projectId ?? null;

    if (projectId !== undefined && projectId !== null) {
      const project = await this.prisma.project.findFirst({
        where: {
          id: projectId,
          userId,
        },
      });

      if (!project) {
        throw new BadRequestException('Invalid project selected');
      }
    }

    if (milestoneId !== undefined && milestoneId !== null) {
      const milestone = await this.prisma.milestone.findFirst({
        where: {
          id: milestoneId,
          project: {
            userId,
          },
        },
      });

      if (!milestone) {
        throw new BadRequestException('Invalid milestone selected');
      }

      if (
        resolvedProjectId !== null &&
        resolvedProjectId !== milestone.projectId
      ) {
        throw new BadRequestException(
          'Milestone does not belong to the selected project',
        );
      }

      resolvedProjectId = milestone.projectId;
    }

    return resolvedProjectId;
  }

  // Create a new task
  async create(userId: number, createTaskDto: CreateTaskDto) {
    const {
      title,
      description,
      dueDate,
      projectId,
      milestoneId,
    } = createTaskDto;

    const resolvedProjectId = await this.validateTaskRelations(
      userId,
      projectId,
      milestoneId,
    );

    return this.prisma.task.create({
      data: {
        title,
        description: description ?? null,
        dueDate: dueDate ? new Date(dueDate) : null,
        projectId: resolvedProjectId,
        milestoneId: milestoneId ?? null,
        userId,
      },
    });
  }

  // Get all tasks of a user
  async findAll(userId: number, query: GetTasksQueryDto) {
    const { search, completed, projectId, page, limit } = query;

    // Validate project ownership when filtering by project
    if (projectId !== undefined) {
      const project = await this.prisma.project.findFirst({
        where: {
          id: projectId,
          userId,
        },
      });

      if (!project) {
        throw new BadRequestException('Invalid project selected');
      }
    }

    const where = {
      userId,
      ...(projectId !== undefined && { projectId }),
      ...(completed !== undefined && { completed }),
      ...(search && {
        OR: [
          { title: { contains: search } },
          { description: { contains: search } },
        ],
      }),
    };

    const [tasks, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        orderBy: {
          createdAt: 'desc',
        },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.task.count({ where }),
    ]);

    return {
      data: tasks,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get Kanban board tasks
  async getBoard(userId: number) {
    const tasks = await this.prisma.task.findMany({
      where: {
        userId,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return {
      TODO: tasks.filter((task) => task.status === 'TODO'),
      IN_PROGRESS: tasks.filter((task) => task.status === 'IN_PROGRESS'),
      DONE: tasks.filter((task) => task.status === 'DONE'),
    };
  }

  // Update task status
  async updateStatus(
    id: number,
    userId: number,
    status: TaskStatus,
  ) {
    const existingTask = await this.prisma.task.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!existingTask) {
      throw new NotFoundException('Task not found');
    }

    return this.prisma.task.update({
      where: {
        id,
      },
      data: {
        status,
        completed: status === 'DONE',
      },
    });
  }

  // Get a single task
  async findOne(id: number, userId: number) {
    const task = await this.prisma.task.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  // Update a task
  async update(id: number, userId: number, updateTaskDto: UpdateTaskDto) {
    const existingTask = await this.prisma.task.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!existingTask) {
      throw new NotFoundException('Task not found');
    }

    const { completed, ...rest } = updateTaskDto;

    const projectId =
      updateTaskDto.projectId !== undefined
        ? updateTaskDto.projectId
        : existingTask.projectId;

    const milestoneId =
      updateTaskDto.milestoneId !== undefined
        ? updateTaskDto.milestoneId
        : existingTask.milestoneId;

    const resolvedProjectId = await this.validateTaskRelations(
      userId,
      projectId,
      milestoneId,
    );

    return this.prisma.task.update({
      where: {
        id,
      },
      data: {
        ...rest,
        projectId: resolvedProjectId,
        ...(updateTaskDto.milestoneId !== undefined && {
          milestoneId: updateTaskDto.milestoneId,
        }),
        ...(completed !== undefined && {
          completed,
          status: completed ? 'DONE' : 'TODO',
        }),
        dueDate:
          updateTaskDto.dueDate !== undefined
            ? updateTaskDto.dueDate
              ? new Date(updateTaskDto.dueDate)
              : null
            : undefined,
      },
    });
  }

  // Delete a task
  async remove(id: number, userId: number) {
    const existingTask = await this.prisma.task.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!existingTask) {
      throw new NotFoundException('Task not found');
    }

    return this.prisma.task.delete({
      where: {
        id,
      },
    });
  }
}
