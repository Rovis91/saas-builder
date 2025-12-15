import { supabase } from '@/lib/supabase';
import { errorService } from './error.service';

export const imageService = {
  /**
   * Check if an image URL is from Supabase storage
   */
  isSupabaseImage(url: string): boolean {
    return url.includes('supabase') || url.includes('storage/v1/object/sign');
  },

  /**
   * Get all images for an entity from the bucket
   * @param agencyId - The agency ID
   * @param entityId - The entity ID (property or listing ID)
   * @returns Promise<string[]> - Array of signed URLs for the entity's images
   */
  async getEntityImages(agencyId: string, entityId: string): Promise<string[]> {
    try {
      // List files in the entity's folder: images/{agencyId}/{entityId}/
      const { data: files, error: listError } = await supabase.storage
        .from('images')
        .list(`${agencyId}/${entityId}/`);

      if (listError) {
        console.error('Error listing images:', listError);
        return [];
      }

      if (!files || files.length === 0) {
        return [];
      }

      // Filter out directories and generate signed URLs for each file
      const imageFiles = files.filter(file => !file.name.endsWith('/'));

      const signedUrlsPromises = imageFiles.map(async (file) => {
        const filePath = `${agencyId}/${entityId}/${file.name}`;
        const { data, error } = await supabase.storage
          .from('images')
          .createSignedUrl(filePath, 60 * 60 * 24 * 30); // 30 days

        if (error) {
          console.error(`Error creating signed URL for ${filePath}:`, error);
          return null;
        }

        return data?.signedUrl;
      });

      const signedUrls = await Promise.all(signedUrlsPromises);
      return signedUrls.filter(url => url !== null) as string[];
    } catch (error) {
      console.error('Error getting entity images:', error);
      return [];
    }
  },


  /**
   * Upload an image to Supabase storage
   * @param agencyId - The agency ID
   * @param entityId - The entity ID (listing or property ID)
   * @param file - The file to upload
   * @returns Promise<void> - Images are loaded dynamically from bucket, not stored in DB
   */
  async uploadImage(agencyId: string, entityId: string, file: File): Promise<void> {
    try {
      // Generate UUID for filename
      const uuid = crypto.randomUUID();

      // Extract file extension
      const extension = file.name.split('.').pop() || 'jpg';

      // Create path: /{agencyId}/{entityId}/{uuid}.{extension}
      const filePath = `${agencyId}/${entityId}/${uuid}.${extension}`;

      // Upload to Supabase storage
      const { error: uploadError } = await supabase.storage
        .from('images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        throw new Error(`Failed to upload image: ${uploadError.message}`);
      }

      // No URL returned - images are loaded dynamically via getEntityImages()
    } catch (error) {
      errorService.handle(error, 'Upload Image');
      throw error;
    }
  },

  /**
   * Copy images from agency listing to property folder
   * @param agencyId - The agency ID
   * @param listingId - The source listing ID
   * @param propertyId - The destination property ID
   */
  async copyImagesFromListingToProperty(agencyId: string, listingId: string, propertyId: string): Promise<void> {
    try {
      // List files in the listing's folder
      const { data: files, error: listError } = await supabase.storage
        .from('images')
        .list(`${agencyId}/${listingId}/`);

      if (listError) {
        console.error('Error listing listing images:', listError);
        return;
      }

      if (!files || files.length === 0) {
        return; // No images to copy
      }

      // Copy each image file to the property folder
      const copyPromises = files
        .filter(file => !file.name.endsWith('/')) // Filter out directories
        .map(async (file) => {
          const sourcePath = `${agencyId}/${listingId}/${file.name}`;
          const destPath = `${agencyId}/${propertyId}/${file.name}`;

          const { error: copyError } = await supabase.storage
            .from('images')
            .copy(sourcePath, destPath);

          if (copyError) {
            console.error(`Error copying image ${file.name}:`, copyError);
          }
        });

      await Promise.all(copyPromises);
    } catch (error) {
      console.error('Error copying images from listing to property:', error);
      // Don't throw - image copying is not critical for property creation
    }
  },

  /**
   * Download external image and upload to property folder
   * @param imageUrl - The external image URL to download
   * @param agencyId - The agency ID
   * @param propertyId - The property ID
   */
  async downloadAndUploadImage(imageUrl: string, agencyId: string, propertyId: string): Promise<void> {
    try {
      // Skip Supabase images (they should be copied, not downloaded)
      if (this.isSupabaseImage(imageUrl)) {
        return;
      }

      // Download the image
      const response = await fetch(imageUrl);
      if (!response.ok) {
        throw new Error(`Failed to download image: ${response.status}`);
      }

      const blob = await response.blob();

      // Generate UUID for filename
      const uuid = crypto.randomUUID();

      // Extract file extension from URL or default to jpg
      const urlParts = imageUrl.split('.');
      const extension = urlParts.length > 1 ? urlParts.pop()?.split('?')[0] || 'jpg' : 'jpg';

      // Create file path
      const filePath = `${agencyId}/${propertyId}/${uuid}.${extension}`;

      // Upload to Supabase storage
      const { error: uploadError } = await supabase.storage
        .from('images')
        .upload(filePath, blob, {
          cacheControl: '3600',
          upsert: false,
          contentType: blob.type || 'image/jpeg'
        });

      if (uploadError) {
        throw new Error(`Failed to upload downloaded image: ${uploadError.message}`);
      }
    } catch (error) {
      console.error(`Error downloading/uploading image ${imageUrl}:`, error);
      // Don't throw - individual image download failures shouldn't stop property creation
    }
  },

  /**
   * Handle image migration when converting listing to property
   * @param agencyId - The agency ID
   * @param listingId - The source listing ID
   * @param propertyId - The destination property ID
   * @param imageUrls - Array of image URLs from the listing
   */
  async migrateImagesToProperty(agencyId: string, listingId: string, propertyId: string, imageUrls: string[]): Promise<void> {
    try {
      // First, copy images from listing folder (if any exist in Supabase)
      await this.copyImagesFromListingToProperty(agencyId, listingId, propertyId);

      // Then download external images
      if (imageUrls && imageUrls.length > 0) {
        const downloadPromises = imageUrls.map(url =>
          this.downloadAndUploadImage(url, agencyId, propertyId)
        );
        await Promise.all(downloadPromises);
      }
    } catch (error) {
      console.error('Error migrating images to property:', error);
      // Don't throw - image migration is not critical for property creation
    }
  },

  /**
   * Delete an image from Supabase storage (if it's a Supabase image)
   * @param url - The image URL to delete
   */
  async deleteImage(url: string): Promise<void> {
    try {
      if (!this.isSupabaseImage(url)) {
        // Not a Supabase image, just return (will be removed from array)
        return;
      }

      // Extract path from URL - handle both signed and public URLs
      // Signed URL format: https://[project-ref].supabase.co/storage/v1/object/sign/images/[path]?token=...
      // Public URL format: https://[project-ref].supabase.co/storage/v1/object/public/images/[path]

      let filePath: string;

      if (url.includes('/storage/v1/object/sign/images/')) {
        // Signed URL
        const urlParts = url.split('/storage/v1/object/sign/images/');
        if (urlParts.length !== 2) {
          throw new Error('Invalid signed Supabase storage URL format');
        }
        // Remove query parameters
        filePath = urlParts[1].split('?')[0];
      } else if (url.includes('/storage/v1/object/public/images/')) {
        // Public URL (fallback for old URLs)
        const urlParts = url.split('/storage/v1/object/public/images/');
        if (urlParts.length !== 2) {
          throw new Error('Invalid public Supabase storage URL format');
        }
        filePath = urlParts[1];
      } else {
        throw new Error('Unsupported Supabase storage URL format');
      }

      // Delete from Supabase storage
      const { error } = await supabase.storage
        .from('images')
        .remove([filePath]);

      if (error) {
        throw new Error(`Failed to delete image: ${error.message}`);
      }
    } catch (error) {
      errorService.handle(error, 'Delete Image');
      throw error;
    }
  }
};
