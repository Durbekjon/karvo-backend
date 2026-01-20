import { ImageDeletionService } from '../services/image-deletion.service';
import { ImageContainer } from '../services/image-deletion.service';

/**
 * Decorator to automatically delete images when an entity is removed
 * This follows the Decorator pattern and makes image deletion automatic
 * 
 * @param entityName Name of the entity for logging purposes
 * @returns Method decorator
 */
export function AutoDeleteImages(entityName: string) {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      const result = await originalMethod.apply(this, args);
      
      // Get the ImageDeletionService from the service container
      const imageDeletionService = this.imageDeletionService as ImageDeletionService;
      
      if (imageDeletionService && result) {
        // If the result is an entity that implements ImageContainer
        if (typeof result.getImageUrls === 'function') {
          await imageDeletionService.deleteImagesForEntity(result, entityName);
        }
        // If the result is an array of entities
        else if (Array.isArray(result) && result.length > 0 && typeof result[0].getImageUrls === 'function') {
          await imageDeletionService.deleteImagesForEntities(result, entityName);
        }
      }

      return result;
    };

    return descriptor;
  };
}

/**
 * Decorator to automatically delete images before an entity is removed
 * This is useful for services that need to delete images before removing the entity
 * 
 * @param entityName Name of the entity for logging purposes
 * @param getEntityFunction Function to get the entity before deletion
 * @returns Method decorator
 */
export function AutoDeleteImagesBefore(entityName: string, getEntityFunction?: (id: string) => Promise<any>) {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      const [id] = args;
      
      // Get the entity before deletion
      let entity: any = null;
      if (getEntityFunction) {
        entity = await getEntityFunction.call(this, id);
      } else if (this.findOne) {
        entity = await this.findOne(id);
      }

      // Delete images if entity exists and implements ImageContainer
      if (entity && typeof entity.getImageUrls === 'function') {
        const imageDeletionService = this.imageDeletionService as ImageDeletionService;
        if (imageDeletionService) {
          await imageDeletionService.deleteImagesForEntity(entity, entityName);
        }
      }

      // Proceed with the original deletion
      return await originalMethod.apply(this, args);
    };

    return descriptor;
  };
}
