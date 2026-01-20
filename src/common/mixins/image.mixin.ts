/**
 * Mixin for entities that store image URLs directly in fields
 * This provides a consistent way to extract image URLs from entities
 */
export class DirectImageMixin {
  /**
   * Extract image URLs from common image fields
   * @param entity Entity with potential image fields
   * @returns Array of image URLs
   */
  static getImageUrls(entity: any): string[] {
    const imageFields = [
      'imageUrl',
      'desktopImageUrl',
      'tabletImageUrl', 
      'mobileImageUrl',
      'desktopImage',
      'tabletImage',
      'mobileImage',
      'image',
      'avatar',
      'logo',
      'banner',
      'thumbnail'
    ];

    const urls: string[] = [];
    
    for (const field of imageFields) {
      if (entity[field] && typeof entity[field] === 'string') {
        urls.push(entity[field]);
      }
    }

    return urls;
  }
}

/**
 * Mixin for entities that have related image entities
 * This provides a consistent way to extract image URLs from related entities
 */
export class RelatedImageMixin {
  /**
   * Extract image URLs from related image entities
   * @param entity Entity with related image entities
   * @param relationName Name of the relation containing images
   * @returns Array of image URLs
   */
  static getImageUrls(entity: any, relationName: string = 'images'): string[] {
    const images = entity[relationName];
    
    if (!images || !Array.isArray(images)) {
      return [];
    }

    return images
      .map((image: any) => image.url)
      .filter((url: any): url is string => typeof url === 'string' && !!url);
  }
}

/**
 * Utility class for common image operations
 */
export class ImageUtils {
  /**
   * Check if a URL is a valid ImageKit URL
   * @param url URL to check
   * @returns boolean
   */
  static isImageKitUrl(url: string): boolean {
    try {
      const parsed = new URL(url);
      return parsed.hostname.includes('imagekit.io') || parsed.hostname.includes('ik.imagekit.io');
    } catch {
      return false;
    }
  }

  /**
   * Extract file ID from ImageKit URL
   * @param url ImageKit URL
   * @returns File ID or null if not found
   */
  static extractFileId(url: string): string | null {
    try {
      const parsed = new URL(url);
      const pathSegments = parsed.pathname.split('/').filter(Boolean);
      return pathSegments[pathSegments.length - 1] || null;
    } catch {
      return null;
    }
  }

  /**
   * Extract file name from ImageKit URL
   * @param url ImageKit URL
   * @returns File name or null if not found
   */
  static extractFileName(url: string): string | null {
    try {
      const parsed = new URL(url);
      const pathSegments = parsed.pathname.split('/').filter(Boolean);
      return pathSegments[pathSegments.length - 1] || null;
    } catch {
      // If URL parsing fails, try to extract from string
      const segments = url.split('/').filter(Boolean);
      return segments[segments.length - 1] || null;
    }
  }
}
