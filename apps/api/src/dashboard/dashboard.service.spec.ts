
import { Test, TestingModule } from '@nestjs/testing';
import { DashboardService } from './dashboard.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ActivityAction } from '../generated/prisma/client.js';

describe('DashboardService', () => {
  let service: DashboardService;

  const mockPrismaService = {
    goal: {
      count: vi.fn(),
    },
    task: {
      count: vi.fn(),
      findMany: vi.fn(),
    },
    project: {
      count: vi.fn(),
      aggregate: vi.fn(),
      findMany: vi.fn(),
    },
    activity: {
      count: vi.fn(),
      findMany: vi.fn(),
      groupBy: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<DashboardService>(DashboardService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return dashboard overview and analytics', async () => {
    mockPrismaService.goal.count
      .mockResolvedValueOnce(10)
      .mockResolvedValueOnce(6);

    mockPrismaService.task.count
      .mockResolvedValueOnce(20)
      .mockResolvedValueOnce(14);

    mockPrismaService.project.count
      .mockResolvedValueOnce(4)
      .mockResolvedValueOnce(2);

    mockPrismaService.project.aggregate.mockResolvedValue({
      _avg: { progress: 62.4 },
    });

    mockPrismaService.task.findMany.mockResolvedValue([
      { id: 1, title: 'Learn NestJS' },
    ]);

    mockPrismaService.project.findMany
      .mockResolvedValueOnce([
        { id: 1, title: 'DevTrack' },
      ])
      .mockResolvedValueOnce([
        { id: 1, title: 'DevTrack' },
      ]);

    const completedAt = new Date();

    mockPrismaService.activity.count.mockResolvedValue(12);

    mockPrismaService.activity.findMany
      .mockResolvedValueOnce([{ createdAt: completedAt }])
      .mockResolvedValueOnce([
        {
          id: 1,
          action: ActivityAction.TASK_COMPLETED,
          description: 'Task completed',
          createdAt: completedAt,
          project: {
            id: 1,
            title: 'DevTrack',
          },
        },
      ]);

    mockPrismaService.activity.groupBy.mockResolvedValue([
      {
        projectId: 1,
        _count: { _all: 12 },
      },
    ]);

    const result = await service.getOverview(1);

    expect(result.goals).toEqual({
      total: 10,
      completed: 6,
      pending: 4,
    });

    expect(result.tasks).toEqual({
      total: 20,
      completed: 14,
      pending: 6,
    });

    expect(result.projects).toEqual({
      total: 4,
      completed: 2,
      averageProgress: 62,
    });

    expect(result.analytics.totalActivities).toBe(12);
    expect(result.analytics.completedTasksThisWeek).toBe(1);
    expect(result.analytics.weeklyProductivity).toHaveLength(7);
    expect(result.analytics.recentActivities).toHaveLength(1);

    expect(result.analytics.projectActivitySummary).toEqual([
      {
        projectId: 1,
        projectTitle: 'DevTrack',
        totalActivities: 12,
      },
    ]);
  });

  it('should scope analytics queries by userId', async () => {
    const userId = 5;

    mockPrismaService.goal.count.mockResolvedValue(0);
    mockPrismaService.task.count.mockResolvedValue(0);
    mockPrismaService.project.count.mockResolvedValue(0);

    mockPrismaService.project.aggregate.mockResolvedValue({
      _avg: { progress: null },
    });

    mockPrismaService.task.findMany.mockResolvedValue([]);
    mockPrismaService.project.findMany.mockResolvedValue([]);

    mockPrismaService.activity.count.mockResolvedValue(0);
    mockPrismaService.activity.findMany.mockResolvedValue([]);
    mockPrismaService.activity.groupBy.mockResolvedValue([]);

    await service.getOverview(userId);

    expect(mockPrismaService.activity.count).toHaveBeenCalledWith({
      where: { userId },
    });

    expect(mockPrismaService.activity.groupBy).toHaveBeenCalledWith({
      by: ['projectId'],
      where: { userId },
      _count: {
        _all: true,
      },
    });

    expect(mockPrismaService.activity.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ userId }),
      }),
    );
  });
});
