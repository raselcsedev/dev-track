
import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

import { CommentsService } from './comments.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('CommentsService', () => {
  let service: CommentsService;

  const mockPrismaService = {
    task: {
      findFirst: vi.fn(),
    },
    comment: {
      create: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CommentsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<CommentsService>(CommentsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a comment', async () => {
      const taskId = 1;
      const userId = 2;
      const dto = { content: '  Great work!  ' };

      const mockComment = {
        id: 1,
        content: 'Great work!',
        taskId,
        userId,
      };

      mockPrismaService.task.findFirst.mockResolvedValue({
        id: taskId,
        userId,
      });

      mockPrismaService.comment.create.mockResolvedValue(mockComment);

      const result = await service.create(taskId, userId, dto);

      expect(result).toEqual(mockComment);
      expect(mockPrismaService.comment.create).toHaveBeenCalledWith({
        data: {
          content: 'Great work!',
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
    });

    it('should throw NotFoundException if task does not belong to user', async () => {
      mockPrismaService.task.findFirst.mockResolvedValue(null);

      await expect(
        service.create(1, 2, { content: 'Hello' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should reject empty comments', async () => {
      mockPrismaService.task.findFirst.mockResolvedValue({
        id: 1,
        userId: 2,
      });

      await expect(
        service.create(1, 2, { content: '   ' }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('findAll', () => {
    it('should return task comments', async () => {
      const comments = [
        { id: 1, content: 'First comment' },
        { id: 2, content: 'Second comment' },
      ];

      mockPrismaService.task.findFirst.mockResolvedValue({
        id: 1,
        userId: 2,
      });

      mockPrismaService.comment.findMany.mockResolvedValue(comments);

      const result = await service.findAll(1, 2);

      expect(result).toEqual(comments);
      expect(mockPrismaService.comment.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { taskId: 1 },
          orderBy: { createdAt: 'asc' },
        }),
      );
    });

    it('should throw NotFoundException for an inaccessible task', async () => {
      mockPrismaService.task.findFirst.mockResolvedValue(null);

      await expect(service.findAll(1, 2)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update a comment', async () => {
      const existingComment = { id: 1, userId: 2 };
      const updatedComment = { id: 1, content: 'Updated comment' };

      mockPrismaService.comment.findFirst.mockResolvedValue(existingComment);
      mockPrismaService.comment.update.mockResolvedValue(updatedComment);

      const result = await service.update(1, 2, {
        content: '  Updated comment  ',
      });

      expect(result).toEqual(updatedComment);
      expect(mockPrismaService.comment.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 1 },
          data: { content: 'Updated comment' },
        }),
      );
    });

    it('should throw NotFoundException if comment does not belong to user', async () => {
      mockPrismaService.comment.findFirst.mockResolvedValue(null);

      await expect(
        service.update(1, 2, { content: 'Updated' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should reject empty updated content', async () => {
      mockPrismaService.comment.findFirst.mockResolvedValue({
        id: 1,
        userId: 2,
      });

      await expect(
        service.update(1, 2, { content: '   ' }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('remove', () => {
    it('should delete a comment', async () => {
      const comment = { id: 1, userId: 2 };

      mockPrismaService.comment.findFirst.mockResolvedValue(comment);
      mockPrismaService.comment.delete.mockResolvedValue(comment);

      const result = await service.remove(1, 2);

      expect(result).toEqual(comment);
      expect(mockPrismaService.comment.delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it('should throw NotFoundException if comment does not belong to user', async () => {
      mockPrismaService.comment.findFirst.mockResolvedValue(null);

      await expect(service.remove(1, 2)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
