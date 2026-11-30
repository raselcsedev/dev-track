import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('TasksService', () => {
  let service: TasksService;

  const prismaMock = {
    task: {
      create: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    },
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
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new task', async () => {
      const userId = 2;

      const createTaskDto = {
        title: 'Learn NestJS Testing',
        description: 'Practice unit testing with Vitest',
        dueDate: '2026-11-30T18:00:00.000Z',
      };

      const mockTask = {
        id: 1,
        ...createTaskDto,
        dueDate: new Date(createTaskDto.dueDate),
        completed: false,
        userId,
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
          userId,
        },
      });

      expect(result).toEqual(mockTask);
    });
  });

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
      });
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
      });
    });
  });

  describe('findOne', () => {
    it('should return a task when found', async () => {
      const mockTask = {
        id: 1,
        title: 'Learn NestJS',
        description: null,
        completed: false,
        dueDate: null,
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

  describe('update', () => {
    it('should update a task successfully', async () => {
      const updateTaskDto = {
        title: 'Learn Advanced NestJS',
        completed: true,
      };

      const existingTask = {
        id: 1,
        title: 'Learn NestJS',
        description: null,
        completed: false,
        dueDate: null,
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
          ...updateTaskDto,
          status: 'DONE',
          dueDate: undefined,
        },
      });

      expect(result).toEqual(updatedTask);
    });

    it('should throw NotFoundException when task does not exist', async () => {
      prismaMock.task.findFirst.mockResolvedValue(null);

      await expect(
        service.update(999, 2, { title: 'Updated Task' }),
      ).rejects.toThrow('Task not found');

      expect(prismaMock.task.update).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('should delete a task successfully', async () => {
      const mockTask = {
        id: 1,
        title: 'Learn NestJS',
        description: null,
        completed: false,
        dueDate: null,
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

  describe('getBoard', () => {
    it('should return tasks grouped by status for a user', async () => {
      const tasks = [
        { id: 1, title: 'Task 1', status: 'TODO' },
        { id: 2, title: 'Task 2', status: 'IN_PROGRESS' },
        { id: 3, title: 'Task 3', status: 'DONE' },
      ];

      prismaMock.task.findMany.mockResolvedValue(tasks);

      const result = await service.getBoard(2);

      expect(prismaMock.task.findMany).toHaveBeenCalledWith({
        where: { userId: 2 },
        orderBy: { updatedAt: 'desc' },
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

    it('should set completed true when status is DONE', async () => {
      prismaMock.task.findFirst.mockResolvedValue({
        id: 1,
        userId: 2,
      });

      await service.updateStatus(1, 2, 'DONE');

      expect(prismaMock.task.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: {
          status: 'DONE',
          completed: true,
        },
      });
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
