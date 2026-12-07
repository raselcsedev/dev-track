
import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';

import { ActivitiesService } from './activities.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ActivityAction } from '../generated/prisma/client.js';

describe('ActivitiesService', () => {
  let service: ActivitiesService;

  const mockPrisma = {
    project: {
      findFirst: vi.fn(),
    },
    activity: {
      create: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ActivitiesService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    service = module.get<ActivitiesService>(ActivitiesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create an activity for an owned project', async () => {
      mockPrisma.project.findFirst.mockResolvedValue({ id: 1, userId: 10 });

      const activity = {
        id: 1,
        action: ActivityAction.TASK_CREATED,
        description: 'Task created',
        projectId: 1,
        userId: 10,
      };

      mockPrisma.activity.create.mockResolvedValue(activity);

      const result = await service.create(
        10,
        1,
        ActivityAction.TASK_CREATED,
        'Task created',
      );

      expect(mockPrisma.project.findFirst).toHaveBeenCalledWith({
        where: { id: 1, userId: 10 },
      });

      expect(mockPrisma.activity.create).toHaveBeenCalledWith({
        data: {
          action: ActivityAction.TASK_CREATED,
          description: 'Task created',
          projectId: 1,
          userId: 10,
        },
      });

      expect(result).toEqual(activity);
    });

    it('should throw NotFoundException when project does not belong to user', async () => {
      mockPrisma.project.findFirst.mockResolvedValue(null);

      await expect(
        service.create(
          20,
          1,
          ActivityAction.TASK_CREATED,
          'Task created',
        ),
      ).rejects.toThrow(NotFoundException);

      expect(mockPrisma.activity.create).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return paginated activities', async () => {
      mockPrisma.project.findFirst.mockResolvedValue({ id: 1, userId: 10 });

      const activities = [
        {
          id: 2,
          action: ActivityAction.TASK_COMPLETED,
          description: 'Task completed',
          projectId: 1,
          userId: 10,
        },
      ];

      mockPrisma.activity.findMany.mockResolvedValue(activities);
      mockPrisma.activity.count.mockResolvedValue(21);

      const result = await service.findAll(1, 10, 2, 10);

      expect(mockPrisma.activity.findMany).toHaveBeenCalledWith({
        where: { projectId: 1, userId: 10 },
        orderBy: { createdAt: 'desc' },
        skip: 10,
        take: 10,
      });

      expect(mockPrisma.activity.count).toHaveBeenCalledWith({
        where: { projectId: 1, userId: 10 },
      });

      expect(result).toEqual({
        data: activities,
        meta: {
          total: 21,
          page: 2,
          limit: 10,
          totalPages: 3,
        },
      });
    });

    it('should return empty activities when no records exist', async () => {
      mockPrisma.project.findFirst.mockResolvedValue({ id: 1, userId: 10 });
      mockPrisma.activity.findMany.mockResolvedValue([]);
      mockPrisma.activity.count.mockResolvedValue(0);

      const result = await service.findAll(1, 10);

      expect(result).toEqual({
        data: [],
        meta: {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0,
        },
      });
    });

    it('should throw NotFoundException when project does not belong to user', async () => {
      mockPrisma.project.findFirst.mockResolvedValue(null);

      await expect(service.findAll(1, 20)).rejects.toThrow(
        NotFoundException,
      );

      expect(mockPrisma.activity.findMany).not.toHaveBeenCalled();
      expect(mockPrisma.activity.count).not.toHaveBeenCalled();
    });
  });
});
