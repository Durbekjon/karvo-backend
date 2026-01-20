import { Injectable, Logger } from '@nestjs/common';
import { ImageUploadService } from '../../modules/image-upload/image-upload.service';

/**
 * Interface for entities that contain image URLs
 */
export interface ImageContainer {
  /**
   * Extract image URLs from the entity
   * @returns Array of image URLs
   */
  getImageUrls(): string[];
}

/**
 * Interface for entities that contain image URLs in specific fields
 */
export interface DirectImageContainer {
  /**
   * Get image URLs from specific fields
   * @returns Array of image URLs
   */
  getImageUrls(): string[];
}

/**
 * Interface for entities that have related image entities
 */
export interface RelatedImageContainer {
  /**
   * Get image URLs from related entities
   * @returns Array of image URLs
   */
  getImageUrls(): string[];
}

/**
 * Service responsible for deleting images from ImageKit when entities are deleted
 * Follows SOLID principles:
 * - Single Responsibility: Only handles image deletion
 * - Open/Closed: Can be extended for new entity types
 * - Dependency Inversion: Depends on abstractions
 */
@Injectable()
export class ImageDeletionService {
  private readonly logger = new Logger(ImageDeletionService.name);

  constructor(private readonly imageUploadService: ImageUploadService) {}

  /**
   * Delete images from ImageKit for any entity that implements ImageContainer
   * @param entity Entity containing image URLs
   * @param entityName Name of the entity for logging purposes
   * @returns Promise<void>
   */
  async deleteImagesForEntity(
    entity: ImageContainer,
    entityName: string
  ): Promise<void> {
    try {
      const imageUrls = entity.getImageUrls();
      
      if (imageUrls.length === 0) {
        this.logger.debug(`No images to delete for ${entityName}`);
        return;
      }

      this.logger.log(`Deleting ${imageUrls.length} images for ${entityName}`);
      
      // Extract file names from URLs
      const fileNames = this.extractFileNamesFromUrls(imageUrls);
      
      if (fileNames.length > 0) {
        await this.imageUploadService.deleteMany(fileNames);
        this.logger.log(`Successfully deleted ${fileNames.length} images for ${entityName}`);
      }
    } catch (error) {
      // Log error but don't throw - image deletion should not fail the main operation
      this.logger.error(
        `Failed to delete images for ${entityName}: ${error.message}`,
        error.stack
      );
    }
  }

  /**
   * Delete images from ImageKit for multiple entities
   * @param entities Array of entities containing image URLs
   * @param entityName Name of the entity type for logging purposes
   * @returns Promise<void>
   */
  async deleteImagesForEntities(
    entities: ImageContainer[],
    entityName: string
  ): Promise<void> {
    try {
      const allImageUrls = entities.flatMap(entity => entity.getImageUrls());
      
      if (allImageUrls.length === 0) {
        this.logger.debug(`No images to delete for ${entities.length} ${entityName} entities`);
        return;
      }

      this.logger.log(`Deleting ${allImageUrls.length} images for ${entities.length} ${entityName} entities`);
      
      // Extract file names from URLs
      const fileNames = this.extractFileNamesFromUrls(allImageUrls);
      
      if (fileNames.length > 0) {
        await this.imageUploadService.deleteMany(fileNames);
        this.logger.log(`Successfully deleted ${fileNames.length} images for ${entities.length} ${entityName} entities`);
      }
    } catch (error) {
      // Log error but don't throw - image deletion should not fail the main operation
      this.logger.error(
        `Failed to delete images for ${entities.length} ${entityName} entities: ${error.message}`,
        error.stack
      );
    }
  }

  /**
   * Extract file names from ImageKit URLs
   * @param urls Array of image URLs
   * @returns Array of file names
   */
  private extractFileNamesFromUrls(urls: string[]): string[] {
    return urls
      .filter((url): url is string => typeof url === 'string' && !!url)
      .map(url => {
        try {
          const parsed = new URL(url);
          const last = parsed.pathname.split('/').filter(Boolean).pop() || '';
          return last;
        } catch {
          // If URL parsing fails, extract filename from the string
          return (url || '').split('/').filter(Boolean).pop() || '';
        }
      })
      .filter(name => !!name);
  }
}
