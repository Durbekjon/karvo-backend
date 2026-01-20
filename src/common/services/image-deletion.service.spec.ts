import { Test, TestingModule } from '@nestjs/testing';
import { ImageDeletionService } from '../common/services/image-deletion.service';
import { ImageUploadService } from '../modules/image-upload/image-upload.service';
import { ImageContainer } from '../common/services/image-deletion.service';

describe('ImageDeletionService', () => {
  let service: ImageDeletionService;
  let imageUploadService: jest.Mocked<ImageUploadService>;

  beforeEach(async () => {
    const mockImageUploadService = {
      deleteMany: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ImageDeletionService,
        {
          provide: ImageUploadService,
          useValue: mockImageUploadService,
        },
      ],
    }).compile();

    service = module.get<ImageDeletionService>(ImageDeletionService);
    imageUploadService = module.get(ImageUploadService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('deleteImagesForEntity', () => {
    it('should delete images for entity with image URLs', async () => {
      const mockEntity: ImageContainer = {
        getImageUrls: () => [
          'https://ik.imagekit.io/test/image1.jpg',
          'https://ik.imagekit.io/test/image2.jpg'
        ]
      };

      imageUploadService.deleteMany.mockResolvedValue([]);

      await service.deleteImagesForEntity(mockEntity, 'TestEntity');

      expect(imageUploadService.deleteMany).toHaveBeenCalledWith(['image1.jpg', 'image2.jpg']);
    });

    it('should handle entity with no images', async () => {
      const mockEntity: ImageContainer = {
        getImageUrls: () => []
      };

      await service.deleteImagesForEntity(mockEntity, 'TestEntity');

      expect(imageUploadService.deleteMany).not.toHaveBeenCalled();
    });

    it('should handle invalid URLs gracefully', async () => {
      const mockEntity: ImageContainer = {
        getImageUrls: () => [
          'https://ik.imagekit.io/test/image1.jpg',
          'invalid-url',
          'https://ik.imagekit.io/test/image2.jpg'
        ]
      };

      imageUploadService.deleteMany.mockResolvedValue([]);

      await service.deleteImagesForEntity(mockEntity, 'TestEntity');

      expect(imageUploadService.deleteMany).toHaveBeenCalledWith(['image1.jpg', 'image2.jpg']);
    });

    it('should not throw error when image deletion fails', async () => {
      const mockEntity: ImageContainer = {
        getImageUrls: () => ['https://ik.imagekit.io/test/image1.jpg']
      };

      imageUploadService.deleteMany.mockRejectedValue(new Error('ImageKit error'));

      // Should not throw
      await expect(service.deleteImagesForEntity(mockEntity, 'TestEntity')).resolves.toBeUndefined();
    });
  });

  describe('deleteImagesForEntities', () => {
    it('should delete images for multiple entities', async () => {
      const mockEntities: ImageContainer[] = [
        {
          getImageUrls: () => ['https://ik.imagekit.io/test/image1.jpg']
        },
        {
          getImageUrls: () => ['https://ik.imagekit.io/test/image2.jpg']
        }
      ];

      imageUploadService.deleteMany.mockResolvedValue([]);

      await service.deleteImagesForEntities(mockEntities, 'TestEntity');

      expect(imageUploadService.deleteMany).toHaveBeenCalledWith(['image1.jpg', 'image2.jpg']);
    });

    it('should handle empty entities array', async () => {
      await service.deleteImagesForEntities([], 'TestEntity');

      expect(imageUploadService.deleteMany).not.toHaveBeenCalled();
    });
  });
});
