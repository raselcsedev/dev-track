
import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';

import { MilestonesService } from './milestones.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { MilestoneStatus } from './dto/create-milestone.dto.js';
import { ActivitiesService } from '../activities/activities.service.js';
import { ActivityAction } from '../generated/prisma/client.js';

describe('MilestonesService', () => {
  let service: MilestonesService;

  const mockTx = {
    project: {
      findFirst: vi.fn(),
      update: vi.fn(),
    },
    milestone: {
      create: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    },
  };

  const mockActivitiesService = {
    create: vi.fn(),
  };

  const mockPrismaService = {
    ...mockTx,
    $transaction: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    mockPrismaService.$transaction.mockImplementation((callback) =>
      callback(mockTx),
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MilestonesService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: ActivitiesService,
          useValue: mockActivitiesService,
        },
      ],
    }).compile();

    service = module.get<MilestonesService>(MilestonesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // CREATE
  describe('create', () => {
    it('should create a milestone, update project progress and log activity', async () => {
      const dto = {
        title: 'API Development',
        description: 'Build REST API',
      };

      const result = {
        id: 1,
        ...dto,
        projectId: 10,
        status: 'PENDING',
      };

      mockTx.project.findFirst.mockResolvedValue({
        id: 10,
        userId: 2,
      });

      mockTx.milestone.create.mockResolvedValue(result);

      mockTx.milestone.count
        .mockResolvedValueOnce(2)
        .mockResolvedValueOnce(1);

      mockTx.project.update.mockResolvedValue({
        id: 10,
        progress: 50,
      });

      mockActivitiesService.create.mockResolvedValue({});

      expect(await service.create(10, 2, dto)).toEqual(result);

      expect(mockTx.milestone.create).toHaveBeenCalledWith({
        data: {
          ...dto,
          dueDate: null,
          projectId: 10,
        },
      });

      expect(mockTx.project.update).toHaveBeenCalledWith({
        where: { id: 10 },
        data: { progress: 50 },
      });

      expect(mockActivitiesService.create).toHaveBeenCalledWith(
        2,
        10,
        ActivityAction.MILESTONE_CREATED,
        'Milestone "API Development" was created',
      );
    });

    it('should throw NotFoundException when creating milestone for another user project', async () => {
      mockTx.project.findFirst.mockResolvedValue(null);

      await expect(
        service.create(10, 2, { title: 'API Development' }),
      ).rejects.toThrow(NotFoundException);

      expect(mockTx.milestone.create).not.toHaveBeenCalled();
      expect(mockActivitiesService.create).not.toHaveBeenCalled();
    });
  });

  // FIND ALL
  describe('findAll', () => {
    it('should return all milestones for a project', async () => {
      const result = [
        { id: 1, title: 'API Development', projectId: 10 },
      ];

      mockPrismaService.project.findFirst.mockResolvedValue({
        id: 10,
        userId: 2,
      });

      mockPrismaService.milestone.findMany.mockResolvedValue(result);

      expect(await service.findAll(10, 2)).toEqual(result);

      expect(mockPrismaService.milestone.findMany).toHaveBeenCalledWith({
        where: { projectId: 10 },
        orderBy: { createdAt: 'asc' },
      });
    });

    it('should throw NotFoundException when listing milestones for another user project', async () => {
      mockPrismaService.project.findFirst.mockResolvedValue(null);

      await expect(service.findAll(10, 2)).rejects.toThrow(
        NotFoundException,
      );

      expect(mockPrismaService.milestone.findMany).not.toHaveBeenCalled();
    });
  });

  // UPDATE
  describe('update', () => {
    it('should update a milestone and recalculate project progress', async () => {
      const existingMilestone = {
        id: 1,
        title: 'API Development',
        projectId: 10,
        status: MilestoneStatus.IN_PROGRESS,
      };

      const dto = {
        title: 'Updated API Development',
      };

      const result = {
        ...existingMilestone,
        ...dto,
      };

      mockTx.project.findFirst.mockResolvedValue({
        id: 10,
        userId: 2,
      });

      mockTx.milestone.findFirst.mockResolvedValue(existingMilestone);
      mockTx.milestone.update.mockResolvedValue(result);

      mockTx.milestone.count
        .mockResolvedValueOnce(4)
        .mockResolvedValueOnce(2);

      mockTx.project.update.mockResolvedValue({
        id: 10,
        progress: 50,
      });

      expect(await service.update(1, 10, 2, dto)).toEqual(result);

      expect(mockTx.project.update).toHaveBeenCalledWith({
        where: { id: 10 },
        data: { progress: 50 },
      });

      expect(mockActivitiesService.create).not.toHaveBeenCalled();
    });

    it('should create activity when milestone is completed', async () => {
      const existingMilestone = {
        id: 1,
        title: 'API Development',
        projectId: 10,
        status: MilestoneStatus.IN_PROGRESS,
      };

      const updatedMilestone = {
        ...existingMilestone,
        status: MilestoneStatus.COMPLETED,
      };

      mockTx.project.findFirst.mockResolvedValue({
        id: 10,
        userId: 2,
      });

      mockTx.milestone.findFirst.mockResolvedValue(existingMilestone);
      mockTx.milestone.update.mockResolvedValue(updatedMilestone);

      mockTx.milestone.count
        .mockResolvedValueOnce(4)
        .mockResolvedValueOnce(2);

      mockTx.project.update.mockResolvedValue({
        id: 10,
        progress: 50,
      });

      mockActivitiesService.create.mockResolvedValue({});

      const result = await service.update(1, 10, 2, {
        status: MilestoneStatus.COMPLETED,
      });

      expect(result).toEqual(updatedMilestone);

      expect(mockActivitiesService.create).toHaveBeenCalledWith(
        2,
        10,
        ActivityAction.MILESTONE_COMPLETED,
        'Milestone "API Development" was completed',
      );
    });

    it('should not create completed activity when milestone is already completed', async () => {
      const existingMilestone = {
        id: 1,
        title: 'API Development',
        projectId: 10,
        status: MilestoneStatus.COMPLETED,
      };

      const updatedMilestone = {
        ...existingMilestone,
        title: 'Updated API Development',
      };

      mockTx.project.findFirst.mockResolvedValue({
        id: 10,
        userId: 2,
      });

      mockTx.milestone.findFirst.mockResolvedValue(existingMilestone);
      mockTx.milestone.update.mockResolvedValue(updatedMilestone);

      mockTx.milestone.count
        .mockResolvedValueOnce(4)
        .mockResolvedValueOnce(4);

      mockTx.project.update.mockResolvedValue({
        id: 10,
        progress: 100,
      });

      const result = await service.update(1, 10, 2, {
        title: 'Updated API Development',
      });

      expect(result).toEqual(updatedMilestone);
      expect(mockActivitiesService.create).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when updating a nonexistent milestone', async () => {
      mockTx.project.findFirst.mockResolvedValue({
        id: 10,
        userId: 2,
      });

      mockTx.milestone.findFirst.mockResolvedValue(null);

      await expect(
        service.update(999, 10, 2, {
          title: 'Updated milestone',
        }),
      ).rejects.toThrow(NotFoundException);

      expect(mockTx.milestone.update).not.toHaveBeenCalled();
      expect(mockActivitiesService.create).not.toHaveBeenCalled();
    });
  });

  // DELETE
  describe('remove', () => {
    it('should delete a milestone and recalculate project progress', async () => {
      const existingMilestone = {
        id: 1,
        title: 'API Development',
        projectId: 10,
      };

      mockTx.project.findFirst.mockResolvedValue({
        id: 10,
        userId: 2,
      });

      mockTx.milestone.findFirst.mockResolvedValue(existingMilestone);
      mockTx.milestone.delete.mockResolvedValue(existingMilestone);

      mockTx.milestone.count
        .mockResolvedValueOnce(3)
        .mockResolvedValueOnce(3);

      mockTx.project.update.mockResolvedValue({
        id: 10,
        progress: 100,
      });

      expect(await service.remove(1, 10, 2)).toEqual(existingMilestone);

      expect(mockTx.project.update).toHaveBeenCalledWith({
        where: { id: 10 },
        data: { progress: 100 },
      });
    });

    it('should reset project progress to zero when no milestones remain', async () => {
      mockTx.project.findFirst.mockResolvedValue({
        id: 10,
        userId: 2,
      });

      mockTx.milestone.findFirst.mockResolvedValue({
        id: 1,
        projectId: 10,
      });

      mockTx.milestone.delete.mockResolvedValue({
        id: 1,
        projectId: 10,
      });

      mockTx.milestone.count
        .mockResolvedValueOnce(0)
        .mockResolvedValueOnce(0);

      await service.remove(1, 10, 2);

      expect(mockTx.project.update).toHaveBeenCalledWith({
        where: { id: 10 },
        data: { progress: 0 },
      });
    });

    it('should throw NotFoundException when deleting a nonexistent milestone', async () => {
      mockTx.project.findFirst.mockResolvedValue({
        id: 10,
        userId: 2,
      });

      mockTx.milestone.findFirst.mockResolvedValue(null);

      await expect(service.remove(999, 10, 2)).rejects.toThrow(
        NotFoundException,
      );

      expect(mockTx.milestone.delete).not.toHaveBeenCalled();
    });
  });
});
