import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { BadRequestException } from '@nestjs/common';
import { ActivitiesService } from '../activities/activities.service.js';
import { ActivityAction } from '../generated/prisma/client.js';

describe('TasksService', () => {
  let service: TasksService;

  const prismaMock = {
    project: {
      findFirst: vi.fn(),
    },
    milestone: {
      findFirst: vi.fn(),
    },
    tag: {
      count: vi.fn(),
      findFirst: vi.fn(),
    },
    task: {
      create: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    },
  };

  const activitiesMock = {
    create: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
        {
          provide: ActivitiesService,
          useValue: activitiesMock,
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // CREATE
  describe('create', () => {
    it('should create a new task', async () => {
      const userId = 2;

      const createTaskDto = {
        title: 'Learn NestJS Testing',
        description: 'Practice unit testing with Vitest',
        dueDate: '2026-11-30T18:00:00.000Z',
        priority: 'HIGH' as const,
      };

      const mockTask = {
        id: 1,
        ...createTaskDto,
        dueDate: new Date(createTaskDto.dueDate),
        completed: false,
        projectId: null,
        milestoneId: null,
        userId,
        tags: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      prismaMock.task.create.mockResolvedValue(mockTask);

      const result = await service.create(userId, createTaskDto);

      expect(prismaMock.task.create).toHaveBeenCalledWith({
        data: {
          title: createTaskDto.title,
          description: createTaskDto.description,
          dueDate: new Date(createTaskDto.dueDate),
          priority: 'HIGH',
          userId,
          projectId: null,
          milestoneId: null,
        },
        include: {
          tags: true,
        },
      });

      expect(result).toEqual(mockTask);
      expect(activitiesMock.create).not.toHaveBeenCalled();
    });

    it('should create a task with valid tags', async () => {
      const userId = 2;
      const tagIds = [1, 2];

      prismaMock.tag.count.mockResolvedValue(2);

      const mockTask = {
        id: 1,
        title: 'Task with tags',
        userId,
        tags: [
          { id: 1, name: 'Frontend' },
          { id: 2, name: 'Backend' },
        ],
      };

      prismaMock.task.create.mockResolvedValue(mockTask);

      const result = await service.create(userId, {
        title: 'Task with tags',
        tagIds,
      });

      expect(prismaMock.tag.count).toHaveBeenCalledWith({
        where: {
          id: { in: tagIds },
          userId,
        },
      });

      expect(prismaMock.task.create).toHaveBeenCalledWith({
        data: {
          title: 'Task with tags',
          description: null,
          dueDate: null,
          priority: undefined,
          projectId: null,
          milestoneId: null,
          userId,
          tags: {
            connect: [{ id: 1 }, { id: 2 }],
          },
        },
        include: {
          tags: true,
        },
      });

      expect(result).toEqual(mockTask);
    });

    it('should reject invalid tag IDs when creating a task', async () => {
      prismaMock.tag.count.mockResolvedValue(1);

      await expect(
        service.create(2, {
          title: 'Invalid tag task',
          tagIds: [1, 999],
        }),
      ).rejects.toThrow(BadRequestException);

      expect(prismaMock.task.create).not.toHaveBeenCalled();
    });

    it('should reject a project belonging to another user', async () => {
      prismaMock.project.findFirst.mockResolvedValue(null);

      await expect(
        service.create(2, {
          title: 'Test task',
          projectId: 10,
        }),
      ).rejects.toThrow(BadRequestException);

      expect(prismaMock.task.create).not.toHaveBeenCalled();
    });

    it('should reject a milestone belonging to another user', async () => {
      prismaMock.milestone.findFirst.mockResolvedValue(null);

      await expect(
        service.create(2, {
          title: 'Test task',
          milestoneId: 10,
        }),
      ).rejects.toThrow(BadRequestException);

      expect(prismaMock.task.create).not.toHaveBeenCalled();
    });

    it('should automatically assign projectId from milestone', async () => {
      const milestone = {
        id: 10,
        projectId: 5,
      };

      prismaMock.milestone.findFirst.mockResolvedValue(milestone);

      prismaMock.task.create.mockResolvedValue({
        id: 1,
        title: 'Milestone task',
        projectId: 5,
        milestoneId: 10,
        userId: 2,
      });

      await service.create(2, {
        title: 'Milestone task',
        milestoneId: 10,
      });

      expect(prismaMock.task.create).toHaveBeenCalledWith({
        data: {
          title: 'Milestone task',
          description: null,
          dueDate: null,
          projectId: 5,
          milestoneId: 10,
          userId: 2,
        },
        include: {
          tags: true,
        },
      });

      expect(activitiesMock.create).toHaveBeenCalledWith(
        2,
        5,
        ActivityAction.TASK_CREATED,
        'Task "Milestone task" was created',
      );
    });

    it('should create activity when task belongs to a project', async () => {
      const userId = 2;

      const mockTask = {
        id: 1,
        title: 'Learn NestJS',
        projectId: 5,
        milestoneId: null,
        userId,
      };

      prismaMock.project.findFirst.mockResolvedValue({
        id: 5,
        userId,
      });

      prismaMock.task.create.mockResolvedValue(mockTask);

      await service.create(userId, {
        title: 'Learn NestJS',
        projectId: 5,
      });

      expect(activitiesMock.create).toHaveBeenCalledWith(
        userId,
        5,
        ActivityAction.TASK_CREATED,
        'Task "Learn NestJS" was created',
      );
    });
  });

  // FIND ALL
  describe('findAll', () => {
    it('should return paginated tasks belonging to a user', async () => {
      const userId = 2;
      const query = {
        page: 1,
        limit: 10,
      };

      const mockTasks = [
        {
          id: 1,
          title: 'Learn NestJS',
          description: null,
          completed: false,
          dueDate: null,
          projectId: null,
          milestoneId: null,
          userId,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      prismaMock.task.findMany.mockResolvedValue(mockTasks);
      prismaMock.task.count.mockResolvedValue(1);

      const result = await service.findAll(userId, query);

      expect(prismaMock.task.findMany).toHaveBeenCalledWith({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip: 0,
        take: 10,
        include: {
          tags: true,
        },
      });

      expect(prismaMock.task.count).toHaveBeenCalledWith({
        where: { userId },
      });

      expect(result).toEqual({
        data: mockTasks,
        meta: {
          total: 1,
          page: 1,
          limit: 10,
          totalPages: 1,
        },
      });
    });

    it('should filter tasks by search term', async () => {
      const userId = 2;
      const query = {
        search: 'NestJS',
        page: 1,
        limit: 10,
      };

      prismaMock.task.findMany.mockResolvedValue([]);
      prismaMock.task.count.mockResolvedValue(0);

      await service.findAll(userId, query);

      expect(prismaMock.task.findMany).toHaveBeenCalledWith({
        where: {
          userId,
          OR: [
            { title: { contains: 'NestJS' } },
            { description: { contains: 'NestJS' } },
          ],
        },
        orderBy: { createdAt: 'desc' },
        skip: 0,
        take: 10,
        include: {
          tags: true,
        },
      });
    });

    it('should filter tasks by priority', async () => {
      const userId = 2;

      prismaMock.task.findMany.mockResolvedValue([]);
      prismaMock.task.count.mockResolvedValue(0);

      await service.findAll(userId, {
        priority: 'HIGH',
        page: 1,
        limit: 10,
      });

      expect(prismaMock.task.findMany).toHaveBeenCalledWith({
        where: {
          userId,
          priority: 'HIGH',
        },
        orderBy: { createdAt: 'desc' },
        skip: 0,
        take: 10,
        include: {
          tags: true,
        },
      });

      expect(prismaMock.task.count).toHaveBeenCalledWith({
        where: {
          userId,
          priority: 'HIGH',
        },
      });
    });

    it('should filter tasks by projectId', async () => {
      const userId = 2;
      const projectId = 5;

      prismaMock.project.findFirst.mockResolvedValue({
        id: projectId,
        userId,
      });

      prismaMock.task.findMany.mockResolvedValue([]);
      prismaMock.task.count.mockResolvedValue(0);

      await service.findAll(userId, {
        projectId,
        page: 1,
        limit: 10,
      });

      expect(prismaMock.project.findFirst).toHaveBeenCalledWith({
        where: {
          id: projectId,
          userId,
        },
      });

      expect(prismaMock.task.findMany).toHaveBeenCalledWith({
        where: {
          userId,
          projectId,
        },
        orderBy: { createdAt: 'desc' },
        skip: 0,
        take: 10,
        include: {
          tags: true,
        },
      });

      expect(prismaMock.task.count).toHaveBeenCalledWith({
        where: {
          userId,
          projectId,
        },
      });
    });

    it('should reject filtering by another user project', async () => {
      prismaMock.project.findFirst.mockResolvedValue(null);

      await expect(
        service.findAll(2, {
          projectId: 99,
          page: 1,
          limit: 10,
        }),
      ).rejects.toThrow(BadRequestException);

      expect(prismaMock.task.findMany).not.toHaveBeenCalled();
      expect(prismaMock.task.count).not.toHaveBeenCalled();
    });

    it('should filter tasks by completed status', async () => {
      const userId = 2;
      const query = {
        completed: true,
        page: 1,
        limit: 10,
      };

      prismaMock.task.findMany.mockResolvedValue([]);
      prismaMock.task.count.mockResolvedValue(0);

      await service.findAll(userId, query);

      expect(prismaMock.task.findMany).toHaveBeenCalledWith({
        where: {
          userId,
          completed: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: 0,
        take: 10,
        include: {
          tags: true,
        },
      });
    });
    it('should filter tasks by tagId', async () => {
      const userId = 2;
      const tagId = 1;

      prismaMock.tag.findFirst.mockResolvedValue({
        id: tagId,
        name: 'Frontend',
        userId,
      });

      prismaMock.task.findMany.mockResolvedValue([]);
      prismaMock.task.count.mockResolvedValue(0);

      await service.findAll(userId, {
        tagId,
        page: 1,
        limit: 10,
      });

      expect(prismaMock.tag.findFirst).toHaveBeenCalledWith({
        where: {
          id: tagId,
          userId,
        },
      });

      expect(prismaMock.task.findMany).toHaveBeenCalledWith({
        where: {
          userId,
          tags: {
            some: {
              id: tagId,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: 0,
        take: 10,
        include: {
          tags: true,
        },
      });
    });
    it('should reject filtering by another user tag', async () => {
  prismaMock.tag.findFirst.mockResolvedValue(null);

  await expect(
    service.findAll(2, {
      tagId: 999,
      page: 1,
      limit: 10,
    }),
  ).rejects.toThrow(BadRequestException);

  expect(prismaMock.tag.findFirst).toHaveBeenCalledWith({
    where: {
      id: 999,
      userId: 2,
    },
  });

  expect(prismaMock.task.findMany).not.toHaveBeenCalled();
  expect(prismaMock.task.count).not.toHaveBeenCalled();
});
  });

  // FIND ONE
  describe('findOne', () => {
    it('should return a task when found', async () => {
      const mockTask = {
        id: 1,
        title: 'Learn NestJS',
        description: null,
        completed: false,
        dueDate: null,
        projectId: null,
        milestoneId: null,
        userId: 2,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      prismaMock.task.findFirst.mockResolvedValue(mockTask);

      const result = await service.findOne(1, 2);

      expect(prismaMock.task.findFirst).toHaveBeenCalledWith({
        where: {
          id: 1,
          userId: 2,
        },
      });

      expect(result).toEqual(mockTask);
    });

    it('should throw NotFoundException when task does not exist', async () => {
      prismaMock.task.findFirst.mockResolvedValue(null);

      await expect(service.findOne(999, 2)).rejects.toThrow('Task not found');
    });
  });

  // UPDATE
  describe('update', () => {
    it('should update a task successfully', async () => {
      const updateTaskDto = {
        title: 'Learn Advanced NestJS',
        completed: true,
        priority: 'HIGH' as const,
      };

      const existingTask = {
        id: 1,
        title: 'Learn NestJS',
        description: null,
        completed: false,
        status: 'TODO' as const,
        dueDate: null,
        projectId: null,
        milestoneId: null,
        userId: 2,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updatedTask = {
        ...existingTask,
        ...updateTaskDto,
        status: 'DONE' as const,
      };

      prismaMock.task.findFirst.mockResolvedValue(existingTask);
      prismaMock.task.update.mockResolvedValue(updatedTask);

      const result = await service.update(1, 2, updateTaskDto);

      expect(prismaMock.task.findFirst).toHaveBeenCalledWith({
        where: {
          id: 1,
          userId: 2,
        },
      });

      expect(prismaMock.task.update).toHaveBeenCalledWith({
        where: {
          id: 1,
        },
        data: {
          title: 'Learn Advanced NestJS',
          projectId: null,
          milestoneId: null,
          completed: true,
          status: 'DONE',
          priority: 'HIGH',
        },
        include: {
          tags: true,
        },
      });

      expect(result).toEqual(updatedTask);
      expect(activitiesMock.create).not.toHaveBeenCalled();
    });

    it('should create activity when updating a project task', async () => {
      const existingTask = {
        id: 1,
        title: 'Learn NestJS',
        description: null,
        completed: false,
        status: 'TODO' as const,
        dueDate: null,
        projectId: 5,
        milestoneId: null,
        userId: 2,
      };

      const updatedTask = {
        ...existingTask,
        title: 'Learn Advanced NestJS',
      };

      prismaMock.task.findFirst.mockResolvedValue(existingTask);
      prismaMock.task.update.mockResolvedValue(updatedTask);

      prismaMock.project.findFirst.mockResolvedValue({
        id: 5,
        userId: 2,
      });

      await service.update(1, 2, {
        title: 'Learn Advanced NestJS',
      });

      expect(activitiesMock.create).toHaveBeenCalledWith(
        2,
        5,
        ActivityAction.TASK_UPDATED,
        'Task "Learn Advanced NestJS" was updated',
      );

      expect(activitiesMock.create).not.toHaveBeenCalledWith(
        2,
        5,
        ActivityAction.TASK_COMPLETED,
        expect.any(String),
      );
    });

    it('should reject a project belonging to another user', async () => {
      const existingTask = {
        id: 1,
        title: 'Existing task',
        completed: false,
        projectId: null,
        milestoneId: null,
        userId: 2,
      };

      prismaMock.task.findFirst.mockResolvedValue(existingTask);
      prismaMock.project.findFirst.mockResolvedValue(null);

      await expect(
        service.update(1, 2, {
          projectId: 99,
        }),
      ).rejects.toThrow(BadRequestException);

      expect(prismaMock.task.update).not.toHaveBeenCalled();
    });

    it('should reject a milestone that does not belong to the selected project', async () => {
      const existingTask = {
        id: 1,
        title: 'Existing task',
        completed: false,
        projectId: 5,
        milestoneId: 10,
        userId: 2,
      };

      prismaMock.task.findFirst.mockResolvedValue(existingTask);

      prismaMock.project.findFirst.mockResolvedValue({
        id: 8,
        userId: 2,
      });

      prismaMock.milestone.findFirst.mockResolvedValue({
        id: 10,
        projectId: 5,
      });

      await expect(
        service.update(1, 2, {
          projectId: 8,
        }),
      ).rejects.toThrow(BadRequestException);

      expect(prismaMock.task.update).not.toHaveBeenCalled();
    });

    it('should unlink milestone while keeping the project', async () => {
      const existingTask = {
        id: 1,
        title: 'Existing task',
        completed: false,
        projectId: 5,
        milestoneId: 10,
        userId: 2,
      };

      const updatedTask = {
        ...existingTask,
        milestoneId: null,
      };

      prismaMock.task.findFirst.mockResolvedValue(existingTask);
      prismaMock.task.update.mockResolvedValue(updatedTask);

      const result = await service.update(1, 2, {
        milestoneId: null,
      });

      expect(prismaMock.task.update).toHaveBeenCalledWith({
        where: {
          id: 1,
        },
        data: {
          projectId: 5,
          milestoneId: null,
        },
        include: {
          tags: true,
        },
      });

      expect(result).toEqual(updatedTask);

      expect(activitiesMock.create).toHaveBeenCalledWith(
        2,
        5,
        ActivityAction.TASK_UPDATED,
        'Task "Existing task" was updated',
      );
    });

    it('should throw NotFoundException when task does not exist', async () => {
      prismaMock.task.findFirst.mockResolvedValue(null);

      await expect(
        service.update(999, 2, {
          title: 'Updated Task',
        }),
      ).rejects.toThrow('Task not found');

      expect(prismaMock.task.update).not.toHaveBeenCalled();
    });
  });

  // REMOVE
  describe('remove', () => {
    it('should delete a task successfully', async () => {
      const mockTask = {
        id: 1,
        title: 'Learn NestJS',
        description: null,
        completed: false,
        dueDate: null,
        projectId: null,
        milestoneId: null,
        userId: 2,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      prismaMock.task.findFirst.mockResolvedValue(mockTask);
      prismaMock.task.delete.mockResolvedValue(mockTask);

      const result = await service.remove(1, 2);

      expect(prismaMock.task.findFirst).toHaveBeenCalledWith({
        where: {
          id: 1,
          userId: 2,
        },
      });

      expect(prismaMock.task.delete).toHaveBeenCalledWith({
        where: {
          id: 1,
        },
      });

      expect(result).toEqual(mockTask);
    });

    it('should throw NotFoundException when task does not exist', async () => {
      prismaMock.task.findFirst.mockResolvedValue(null);

      await expect(service.remove(999, 2)).rejects.toThrow('Task not found');

      expect(prismaMock.task.delete).not.toHaveBeenCalled();
    });
  });

  // GET BOARD
  describe('getBoard', () => {
    it('should return tasks grouped by status for a user', async () => {
      const tasks = [
        {
          id: 1,
          title: 'Task 1',
          status: 'TODO',
          projectId: null,
          milestoneId: null,
        },
        {
          id: 2,
          title: 'Task 2',
          status: 'IN_PROGRESS',
          projectId: null,
          milestoneId: null,
        },
        {
          id: 3,
          title: 'Task 3',
          status: 'DONE',
          projectId: null,
          milestoneId: null,
        },
      ];

      prismaMock.task.findMany.mockResolvedValue(tasks);

      const result = await service.getBoard(2);

      expect(prismaMock.task.findMany).toHaveBeenCalledWith({
        where: { userId: 2 },
        orderBy: { updatedAt: 'desc' },
        include: {
          tags: true,
        },
      });

      expect(result).toEqual({
        TODO: [tasks[0]],
        IN_PROGRESS: [tasks[1]],
        DONE: [tasks[2]],
      });
    });

    it('should return empty arrays when user has no tasks', async () => {
      prismaMock.task.findMany.mockResolvedValue([]);

      const result = await service.getBoard(2);

      expect(result).toEqual({
        TODO: [],
        IN_PROGRESS: [],
        DONE: [],
      });
    });
  });

  // UPDATE STATUS
  describe('updateStatus', () => {
    it('should update task status to IN_PROGRESS', async () => {
      const existingTask = {
        id: 1,
        title: 'Learn NestJS',
        userId: 2,
      };

      const updatedTask = {
        ...existingTask,
        status: 'IN_PROGRESS',
        completed: false,
      };

      prismaMock.task.findFirst.mockResolvedValue(existingTask);
      prismaMock.task.update.mockResolvedValue(updatedTask);

      const result = await service.updateStatus(1, 2, 'IN_PROGRESS');

      expect(prismaMock.task.findFirst).toHaveBeenCalledWith({
        where: { id: 1, userId: 2 },
        include: {
          tags: true,
        },
      });

      expect(prismaMock.task.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: {
          status: 'IN_PROGRESS',
          completed: false,
        },
      });

      expect(result).toEqual(updatedTask);
    });

    it('should update task status to IN_PROGRESS and create activity', async () => {
      const existingTask = {
        id: 1,
        title: 'Learn NestJS',
        status: 'TODO' as const,
        projectId: 10,
        userId: 2,
      };

      const updatedTask = {
        ...existingTask,
        status: 'IN_PROGRESS' as const,
        completed: false,
      };

      prismaMock.task.findFirst.mockResolvedValue(existingTask);
      prismaMock.task.update.mockResolvedValue(updatedTask);

      const result = await service.updateStatus(1, 2, 'IN_PROGRESS');

      expect(result).toEqual(updatedTask);

      expect(activitiesMock.create).toHaveBeenCalledWith(
        2,
        10,
        ActivityAction.TASK_STATUS_CHANGED,
        'Task "Learn NestJS" status changed from TODO to IN_PROGRESS',
      );

      expect(activitiesMock.create).toHaveBeenCalledTimes(1);
    });

    it('should set completed true and create completion activities when status is DONE', async () => {
      const existingTask = {
        id: 1,
        title: 'Learn NestJS',
        status: 'IN_PROGRESS' as const,
        projectId: 10,
        userId: 2,
      };

      const updatedTask = {
        ...existingTask,
        status: 'DONE' as const,
        completed: true,
      };

      prismaMock.task.findFirst.mockResolvedValue(existingTask);
      prismaMock.task.update.mockResolvedValue(updatedTask);

      const result = await service.updateStatus(1, 2, 'DONE');

      expect(result).toEqual(updatedTask);

      expect(prismaMock.task.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: {
          status: 'DONE',
          completed: true,
        },
      });

      expect(activitiesMock.create).toHaveBeenNthCalledWith(
        1,
        2,
        10,
        ActivityAction.TASK_STATUS_CHANGED,
        'Task "Learn NestJS" status changed from IN_PROGRESS to DONE',
      );

      expect(activitiesMock.create).toHaveBeenNthCalledWith(
        2,
        2,
        10,
        ActivityAction.TASK_COMPLETED,
        'Task "Learn NestJS" was completed',
      );

      expect(activitiesMock.create).toHaveBeenCalledTimes(2);
    });

    it('should not create activity when status remains unchanged', async () => {
      const existingTask = {
        id: 1,
        title: 'Learn NestJS',
        status: 'IN_PROGRESS' as const,
        projectId: 10,
        userId: 2,
      };

      const updatedTask = {
        ...existingTask,
        completed: false,
      };

      prismaMock.task.findFirst.mockResolvedValue(existingTask);
      prismaMock.task.update.mockResolvedValue(updatedTask);

      await service.updateStatus(1, 2, 'IN_PROGRESS');

      expect(activitiesMock.create).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when task does not exist', async () => {
      prismaMock.task.findFirst.mockResolvedValue(null);

      await expect(service.updateStatus(999, 2, 'DONE')).rejects.toThrow(
        'Task not found',
      );

      expect(prismaMock.task.update).not.toHaveBeenCalled();
    });
  });
});
