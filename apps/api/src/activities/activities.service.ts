
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { ActivityAction } from '../generated/prisma/client.js';

@Injectable()
export class ActivitiesService {
  constructor(private readonly prisma: PrismaService) {}

  // Create a new activity
  async create(
    userId: number,
    projectId: number,
    action: ActivityAction,
    description: string,
  ) {
    const project = await this.prisma.project.findFirst({
      where: {
        id: projectId,
        userId,
      },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return this.prisma.activity.create({
      data: {
        action,
        description,
        projectId,
        userId,
      },
    });
  }

  // Get project activities with pagination
  async findAll(
    projectId: number,
    userId: number,
    page = 1,
    limit = 10,
  ) {
    const project = await this.prisma.project.findFirst({
      where: {
        id: projectId,
        userId,
      },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const where = {
      projectId,
      userId,
    };

    const [activities, total] = await Promise.all([
      this.prisma.activity.findMany({
        where,
        orderBy: {
          createdAt: 'desc',
        },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.activity.count({ where }),
    ]);

    return {
      data: activities,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
