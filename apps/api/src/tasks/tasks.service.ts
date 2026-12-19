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
import { ActivitiesService } from '../activities/activities.service.js';
import { ActivityAction } from '../generated/prisma/client.js';

@Injectable()
export class TasksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly activitiesService: ActivitiesService,
  ) {}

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

  // Validate tag ownership
  private async validateTaskTags(
    userId: number,
    tagIds?: number[],
  ): Promise<void> {
    if (tagIds === undefined || tagIds.length === 0) {
      return;
    }

    const uniqueTagIds = [...new Set(tagIds)];

    const count = await this.prisma.tag.count({
      where: {
        id: { in: uniqueTagIds },
        userId,
      },
    });

    if (count !== uniqueTagIds.length) {
      throw new BadRequestException('One or more invalid tags selected');
    }
  }

  // Automatically log task activity
  private async logTaskActivity(
    userId: number,
    projectId: number | null,
    action: ActivityAction,
    description: string,
  ) {
    if (!projectId) {
      return;
    }

    await this.activitiesService.create(userId, projectId, action, description);
  }

  // Create a new task
  async create(userId: number, createTaskDto: CreateTaskDto) {
    const {
      title,
      description,
      dueDate,
      priority,
      projectId,
      milestoneId,
      tagIds,
    } = createTaskDto;

    const resolvedProjectId = await this.validateTaskRelations(
      userId,
      projectId,
      milestoneId,
    );

    // Validate tag ownership
    await this.validateTaskTags(userId, tagIds);

    const task = await this.prisma.task.create({
      data: {
        title,
        description: description ?? null,
        dueDate: dueDate ? new Date(dueDate) : null,
        priority,
        projectId: resolvedProjectId,
        milestoneId: milestoneId ?? null,
        userId,
        ...(tagIds !== undefined && {
          tags: {
            connect: tagIds.map((id) => ({ id })),
          },
        }),
      },
      include: {
        tags: true,
      },
    });

    await this.logTaskActivity(
      userId,
      task.projectId,
      ActivityAction.TASK_CREATED,
      `Task "${task.title}" was created`,
    );

    return task;
  }

  // Get all tasks of a user
  async findAll(userId: number, query: GetTasksQueryDto) {
    const { search, completed, projectId, priority, tagId, page, limit } =
      query;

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

    // Validate tag ownership when filtering by tag
    if (tagId !== undefined) {
      const tag = await this.prisma.tag.findFirst({
        where: {
          id: tagId,
          userId,
        },
      });

      if (!tag) {
        throw new BadRequestException('Invalid tag selected');
      }
    }

    const where = {
      userId,
      ...(projectId !== undefined && { projectId }),
      ...(completed !== undefined && { completed }),
      ...(priority && { priority }),
      ...(tagId !== undefined && {
        tags: {
          some: {
            id: tagId,
          },
        },
      }),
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
        include: {
          tags: true,
        },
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
      include: {
        tags: true,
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
  async updateStatus(id: number, userId: number, status: TaskStatus) {
    const existingTask = await this.prisma.task.findFirst({
      where: {
        id,
        userId,
      },

      include: {
        tags: true,
      },
    });

    if (!existingTask) {
      throw new NotFoundException('Task not found');
    }

    const updatedTask = await this.prisma.task.update({
      where: {
        id,
      },
      data: {
        status,
        completed: status === TaskStatus.DONE,
      },
    });

    if (existingTask.status !== updatedTask.status) {
      await this.logTaskActivity(
        userId,
        updatedTask.projectId,
        ActivityAction.TASK_STATUS_CHANGED,
        `Task "${updatedTask.title}" status changed from ${existingTask.status} to ${updatedTask.status}`,
      );

      if (updatedTask.status === TaskStatus.DONE) {
        await this.logTaskActivity(
          userId,
          updatedTask.projectId,
          ActivityAction.TASK_COMPLETED,
          `Task "${updatedTask.title}" was completed`,
        );
      }
    }

    return updatedTask;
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

    const { completed, tagIds, ...rest } = updateTaskDto;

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

    // Validate tag ownership
    await this.validateTaskTags(userId, tagIds);

    const updatedTask = await this.prisma.task.update({
      where: { id },
      data: {
        ...rest,
        projectId: resolvedProjectId,
        milestoneId,

        ...(tagIds !== undefined && {
          tags: {
            set: tagIds.map((tagId) => ({ id: tagId })),
          },
        }),

        ...(completed !== undefined
          ? {
              completed,
              status: completed ? TaskStatus.DONE : TaskStatus.TODO,
            }
          : {}),
      },
      include: {
        tags: true,
      },
    });

    // Log task update
    await this.logTaskActivity(
      userId,
      updatedTask.projectId,
      ActivityAction.TASK_UPDATED,
      `Task "${updatedTask.title}" was updated`,
    );

    // Log status change
    if (existingTask.status !== updatedTask.status) {
      await this.logTaskActivity(
        userId,
        updatedTask.projectId,
        ActivityAction.TASK_STATUS_CHANGED,
        `Task "${updatedTask.title}" status changed from ${existingTask.status} to ${updatedTask.status}`,
      );

      if (updatedTask.status === TaskStatus.DONE) {
        await this.logTaskActivity(
          userId,
          updatedTask.projectId,
          ActivityAction.TASK_COMPLETED,
          `Task "${updatedTask.title}" was completed`,
        );
      }
    }

    return updatedTask;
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
