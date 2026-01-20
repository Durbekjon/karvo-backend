import { DirectImageMixin, RelatedImageMixin, ImageUtils } from './image.mixin';

describe('Image Mixins', () => {
  describe('DirectImageMixin', () => {
    it('should extract image URLs from common fields', () => {
      const entity = {
        imageUrl: 'https://ik.imagekit.io/test/image1.jpg',
        desktopImageUrl: 'https://ik.imagekit.io/test/image2.jpg',
        tabletImageUrl: 'https://ik.imagekit.io/test/image3.jpg',
        mobileImageUrl: 'https://ik.imagekit.io/test/image4.jpg',
        desktopImage: 'https://ik.imagekit.io/test/image5.jpg',
        tabletImage: 'https://ik.imagekit.io/test/image6.jpg',
        mobileImage: 'https://ik.imagekit.io/test/image7.jpg',
        avatar: 'https://ik.imagekit.io/test/image8.jpg',
        logo: 'https://ik.imagekit.io/test/image9.jpg',
        banner: 'https://ik.imagekit.io/test/image10.jpg',
        thumbnail: 'https://ik.imagekit.io/test/image11.jpg',
        otherField: 'not-an-image'
      };

      const urls = DirectImageMixin.getImageUrls(entity);

      expect(urls).toEqual([
        'https://ik.imagekit.io/test/image1.jpg',
        'https://ik.imagekit.io/test/image2.jpg',
        'https://ik.imagekit.io/test/image3.jpg',
        'https://ik.imagekit.io/test/image4.jpg',
        'https://ik.imagekit.io/test/image5.jpg',
        'https://ik.imagekit.io/test/image6.jpg',
        'https://ik.imagekit.io/test/image7.jpg',
        'https://ik.imagekit.io/test/image8.jpg',
        'https://ik.imagekit.io/test/image9.jpg',
        'https://ik.imagekit.io/test/image10.jpg',
        'https://ik.imagekit.io/test/image11.jpg'
      ]);
    });

    it('should handle entity with no image fields', () => {
      const entity = {
        name: 'test',
        description: 'test description'
      };

      const urls = DirectImageMixin.getImageUrls(entity);

      expect(urls).toEqual([]);
    });

    it('should handle null and undefined values', () => {
      const entity = {
        imageUrl: null,
        desktopImageUrl: undefined,
        tabletImageUrl: '',
        mobileImageUrl: 'https://ik.imagekit.io/test/image.jpg'
      };

      const urls = DirectImageMixin.getImageUrls(entity);

      expect(urls).toEqual(['https://ik.imagekit.io/test/image.jpg']);
    });
  });

  describe('RelatedImageMixin', () => {
    it('should extract image URLs from related entities', () => {
      const entity = {
        images: [
          { url: 'https://ik.imagekit.io/test/image1.jpg' },
          { url: 'https://ik.imagekit.io/test/image2.jpg' },
          { url: null },
          { url: 'https://ik.imagekit.io/test/image3.jpg' }
        ]
      };

      const urls = RelatedImageMixin.getImageUrls(entity, 'images');

      expect(urls).toEqual([
        'https://ik.imagekit.io/test/image1.jpg',
        'https://ik.imagekit.io/test/image2.jpg',
        'https://ik.imagekit.io/test/image3.jpg'
      ]);
    });

    it('should handle entity with no related images', () => {
      const entity = {
        images: []
      };

      const urls = RelatedImageMixin.getImageUrls(entity, 'images');

      expect(urls).toEqual([]);
    });

    it('should handle entity with undefined relation', () => {
      const entity = {};

      const urls = RelatedImageMixin.getImageUrls(entity, 'images');

      expect(urls).toEqual([]);
    });

    it('should use default relation name', () => {
      const entity = {
        images: [
          { url: 'https://ik.imagekit.io/test/image1.jpg' }
        ]
      };

      const urls = RelatedImageMixin.getImageUrls(entity);

      expect(urls).toEqual(['https://ik.imagekit.io/test/image1.jpg']);
    });
  });

  describe('ImageUtils', () => {
    describe('isImageKitUrl', () => {
      it('should return true for valid ImageKit URLs', () => {
        expect(ImageUtils.isImageKitUrl('https://ik.imagekit.io/test/image.jpg')).toBe(true);
        expect(ImageUtils.isImageKitUrl('https://imagekit.io/test/image.jpg')).toBe(true);
      });

      it('should return false for non-ImageKit URLs', () => {
        expect(ImageUtils.isImageKitUrl('https://example.com/image.jpg')).toBe(false);
        expect(ImageUtils.isImageKitUrl('invalid-url')).toBe(false);
      });
    });

    describe('extractFileId', () => {
      it('should extract file ID from ImageKit URL', () => {
        expect(ImageUtils.extractFileId('https://ik.imagekit.io/test/image.jpg')).toBe('image.jpg');
        expect(ImageUtils.extractFileId('https://ik.imagekit.io/folder/subfolder/image.jpg')).toBe('image.jpg');
      });

      it('should return null for invalid URLs', () => {
        expect(ImageUtils.extractFileId('invalid-url')).toBe(null);
      });
    });

    describe('extractFileName', () => {
      it('should extract file name from ImageKit URL', () => {
        expect(ImageUtils.extractFileName('https://ik.imagekit.io/test/image.jpg')).toBe('image.jpg');
        expect(ImageUtils.extractFileName('https://ik.imagekit.io/folder/subfolder/image.jpg')).toBe('image.jpg');
      });

      it('should handle invalid URLs by extracting from string', () => {
        expect(ImageUtils.extractFileName('invalid-url/image.jpg')).toBe('image.jpg');
      });

      it('should return null for empty strings', () => {
        expect(ImageUtils.extractFileName('')).toBe(null);
      });
    });
  });
});
