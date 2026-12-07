import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { UpdateProjectDto } from './dto/update-project.dto.js';
import { ActivitiesService } from '../activities/activities.service.js';
import { ActivityAction } from '../generated/prisma/client.js';

@Injectable()
export class ProjectsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly activitiesService: ActivitiesService,
  ) {}

  // Create a new project
  async create(userId: number, createProjectDto: CreateProjectDto) {
    const { title, description, status, startDate, endDate, goalId } =
      createProjectDto;

    // Validate goal ownership
    if (goalId !== undefined) {
      const goal = await this.prisma.goal.findFirst({
        where: {
          id: goalId,
          userId,
        },
      });

      if (!goal) {
        throw new BadRequestException('Invalid goal selected');
      }
    }

    const project = await this.prisma.project.create({
      data: {
        title,
        description: description ?? null,
        status,
        progress: 0,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        goalId: goalId ?? null,
        userId,
      },
    });

    // Automatically create project activity
    await this.activitiesService.create(
      userId,
      project.id,
      ActivityAction.PROJECT_CREATED,
      `Project "${project.title}" was created`,
    );

    return project;
  }

  // Get all projects of a user
  async findAll(userId: number) {
    return this.prisma.project.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Get a single project
  async findOne(id: number, userId: number) {
    const project = await this.prisma.project.findFirst({
      where: { id, userId },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return project;
  }

  // Update a project
  async update(id: number, userId: number, updateProjectDto: UpdateProjectDto) {
    const existingProject = await this.prisma.project.findFirst({
      where: { id, userId },
    });

    if (!existingProject) {
      throw new NotFoundException('Project not found');
    }

    // Validate goal ownership when goalId is provided
    // Validate goal ownership when a non-null goalId is provided
    if (
      updateProjectDto.goalId !== undefined &&
      updateProjectDto.goalId !== null
    ) {
      const goal = await this.prisma.goal.findFirst({
        where: {
          id: updateProjectDto.goalId,
          userId,
        },
      });

      if (!goal) {
        throw new BadRequestException('Invalid goal selected');
      }
    }

    return this.prisma.project.update({
      where: { id },
      data: {
        ...updateProjectDto,
        startDate:
          updateProjectDto.startDate !== undefined
            ? updateProjectDto.startDate
              ? new Date(updateProjectDto.startDate)
              : null
            : undefined,
        endDate:
          updateProjectDto.endDate !== undefined
            ? updateProjectDto.endDate
              ? new Date(updateProjectDto.endDate)
              : null
            : undefined,
      },
    });
  }

  // Delete a project
  async remove(id: number, userId: number) {
    const existingProject = await this.prisma.project.findFirst({
      where: { id, userId },
    });

    if (!existingProject) {
      throw new NotFoundException('Project not found');
    }

    return this.prisma.project.delete({
      where: { id },
    });
  }
}
