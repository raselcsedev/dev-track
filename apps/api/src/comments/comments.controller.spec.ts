
import { Test, TestingModule } from '@nestjs/testing';
import { CommentsController } from './comments.controller.js';
import { CommentsService } from './comments.service.js';

describe('CommentsController', () => {
  let controller: CommentsController;

  const mockCommentsService = {
    create: vi.fn(),
    findAll: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CommentsController],
      providers: [
        {
          provide: CommentsService,
          useValue: mockCommentsService,
        },
      ],
    }).compile();

    controller = module.get<CommentsController>(CommentsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a comment', async () => {
      const dto = { content: 'Great work!' };
      const comment = { id: 1, ...dto, taskId: 10, userId: 2 };

      mockCommentsService.create.mockResolvedValue(comment);

      const result = await controller.create(10, 2, dto);

      expect(result).toEqual(comment);
      expect(mockCommentsService.create).toHaveBeenCalledWith(
        10,
        2,
        dto,
      );
    });
  });

  describe('findAll', () => {
    it('should return all task comments', async () => {
      const comments = [{ id: 1, content: 'First comment' }];

      mockCommentsService.findAll.mockResolvedValue(comments);

      const result = await controller.findAll(10, 2);

      expect(result).toEqual(comments);
      expect(mockCommentsService.findAll).toHaveBeenCalledWith(10, 2);
    });
  });

  describe('update', () => {
    it('should update a comment', async () => {
      const dto = { content: 'Updated comment' };
      const comment = { id: 1, ...dto };

      mockCommentsService.update.mockResolvedValue(comment);

      const result = await controller.update(1, 2, dto);

      expect(result).toEqual(comment);
      expect(mockCommentsService.update).toHaveBeenCalledWith(
        1,
        2,
        dto,
      );
    });
  });

  describe('remove', () => {
    it('should delete a comment', async () => {
      const response = { id: 1 };

      mockCommentsService.remove.mockResolvedValue(response);

      const result = await controller.remove(1, 2);

      expect(result).toEqual(response);
      expect(mockCommentsService.remove).toHaveBeenCalledWith(1, 2);
    });
  });
});
