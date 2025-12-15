import { supabase } from '@/lib/supabase';
import { errorService } from './error.service';

// Document metadata extracted from filename
export interface DocumentMetadata {
  filename: string; // Full filename with path
  originalName: string; // Original name without encoding
  type: string; // Document type (bail, diagnostic, permis, etc.)
  uploadedAt: string; // ISO date string
  extension: string; // File extension
  filePath: string; // Storage path
}

// Allowed MIME types for document uploads
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
  'text/csv',
  'application/octet-stream',
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/zip',
  'application/x-zip-compressed'
];

// User-friendly file type names for error messages
const MIME_TYPE_LABELS: Record<string, string> = {
  'application/pdf': 'PDF',
  'application/msword': 'Word (.doc)',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Word (.docx)',
  'application/vnd.ms-excel': 'Excel (.xls)',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'Excel (.xlsx)',
  'text/plain': 'Texte (.txt)',
  'text/csv': 'CSV (.csv)',
  'application/octet-stream': 'Fichier binaire',
  'image/jpeg': 'Image JPEG',
  'image/png': 'Image PNG',
  'image/webp': 'Image WebP',
  'application/zip': 'Archive ZIP',
  'application/x-zip-compressed': 'Archive ZIP'
};

// Document types
const DOCUMENT_TYPES = [
  'bail', 'diagnostic', 'permis', 'procuration', 'etat-des-lieux',
  'facture', 'contrat', 'attestation', 'autre'
] as const;

export type DocumentType = typeof DOCUMENT_TYPES[number];

export const documentService = {
  /**
   * Validate if a file type is allowed for upload
   */
  isFileTypeAllowed(file: File): boolean {
    return ALLOWED_MIME_TYPES.includes(file.type);
  },

  /**
   * Get allowed file types as a user-friendly string
   */
  getAllowedFileTypesString(): string {
    const labels = ALLOWED_MIME_TYPES.map(type => MIME_TYPE_LABELS[type] || type).join(', ');
    return labels;
  },

  /**
   * Get file type label for error messages
   */
  getFileTypeLabel(mimeType: string): string {
    return MIME_TYPE_LABELS[mimeType] || mimeType;
  },

  /**
   * Sanitize filename by removing special characters and spaces
   */
  sanitizeFilename(filename: string): string {
    return filename
      .toLowerCase()
      .replace(/[^a-z0-9\-_]/g, '-') // Replace special chars with dash
      .replace(/-+/g, '-') // Replace multiple dashes with single
      .replace(/^-|-$/g, ''); // Remove leading/trailing dashes
  },

  /**
   * Check if a document URL is from Supabase storage
   */
  isSupabaseDocument(url: string): boolean {
    return url.includes('supabase');
  },

  /**
   * Parse document metadata from filename
   * Filename format: {type}_{originalName}_{timestamp}.{extension}
   */
  parseDocumentMetadata(filename: string, filePath: string): DocumentMetadata | null {
    // Extract filename from path
    const baseFilename = filename.split('/').pop() || '';
    if (!baseFilename) return null;

    // Split by underscores to get parts
    const parts = baseFilename.split('_');
    if (parts.length < 3) return null;

    const extension = parts[parts.length - 1].split('.')[1] || '';
    const timestamp = parts[parts.length - 1].split('.')[0];
    const type = parts[0];

    // Reconstruct original name (everything between type and timestamp)
    const originalNameParts = parts.slice(1, -1);
    const originalName = originalNameParts.join('_');

    return {
      filename: baseFilename,
      originalName,
      type,
      uploadedAt: new Date(parseInt(timestamp) * 1000).toISOString(),
      extension,
      filePath
    };
  },

  /**
   * Get all documents for an entity from the bucket
   * @param agencyId - The agency ID
   * @param entityId - The entity ID (property or listing ID)
   * @returns Promise<DocumentMetadata[]> - Array of document metadata
   */
  async getEntityDocuments(agencyId: string, entityId: string): Promise<DocumentMetadata[]> {
    try {
      // List files in the entity's folder: documents/{agencyId}/{entityId}/
      const { data: files, error: listError } = await supabase.storage
        .from('documents')
        .list(`${agencyId}/${entityId}/`);

      if (listError) {
        console.error('Error listing documents:', listError);
        return [];
      }

      if (!files || files.length === 0) {
        return [];
      }

      // Filter out directories and parse metadata
      const documentFiles = files.filter(file => !file.name.endsWith('/'));
      const documents: DocumentMetadata[] = [];

      for (const file of documentFiles) {
        const filePath = `${agencyId}/${entityId}/${file.name}`;
        const metadata = this.parseDocumentMetadata(file.name, filePath);
        if (metadata) {
          documents.push(metadata);
        }
      }

      return documents;
    } catch (error) {
      console.error('Error getting entity documents:', error);
      return [];
    }
  },

  /**
   * Upload a document to Supabase storage
   * @param agencyId - The agency ID
   * @param entityId - The entity ID (property or listing ID)
   * @param file - The file to upload
   * @param documentType - The document type (bail, diagnostic, etc.)
   * @param originalName - The original document name
   * @returns Promise<void> - Documents are loaded dynamically from bucket
   */
  async uploadDocument(
    agencyId: string,
    entityId: string,
    file: File,
    documentType: DocumentType,
    originalName: string
  ): Promise<void> {
    // Validate file type before upload
    if (!this.isFileTypeAllowed(file)) {
      const allowedTypes = this.getAllowedFileTypesString();
      throw new Error(`Type de fichier non autorisé. Types acceptés: ${allowedTypes}`);
    }

    // Validate document type
    if (!DOCUMENT_TYPES.includes(documentType)) {
      throw new Error(`Type de document invalide. Types acceptés: ${DOCUMENT_TYPES.join(', ')}`);
    }

    try {
      // Sanitize original name
      const sanitizedName = this.sanitizeFilename(originalName);
      const timestamp = Math.floor(Date.now() / 1000);
      const extension = file.name.split('.').pop() || 'pdf';

      // Create filename: {type}_{originalName}_{timestamp}.{extension}
      const filename = `${documentType}_${sanitizedName}_${timestamp}.${extension}`;

      // Create path: /{agencyId}/{entityId}/{filename}
      const filePath = `${agencyId}/${entityId}/${filename}`;

      // Upload to Supabase storage
      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        throw new Error(`Failed to upload document: ${uploadError.message}`);
      }

      // No URL returned - documents are loaded dynamically via getEntityDocuments()
    } catch (error) {
      errorService.handle(error, 'Upload Document');
      throw error;
    }
  },

  /**
   * Delete a document from Supabase storage
   * @param filePath - The document file path to delete
   */
  async deleteDocument(filePath: string): Promise<void> {
    try {
      // Delete from Supabase storage
      const { error } = await supabase.storage
        .from('documents')
        .remove([filePath]);

      if (error) {
        throw new Error(`Failed to delete document: ${error.message}`);
      }
    } catch (error) {
      errorService.handle(error, 'Delete Document');
      throw error;
    }
  },

  /**
   * Download a document
   * @param filePath - The document file path
   * @param filename - The download filename
   */
  async downloadDocument(filePath: string, filename: string): Promise<void> {
    try {
      const { data, error } = await supabase.storage
        .from('documents')
        .download(filePath);

      if (error) {
        throw new Error(`Failed to download document: ${error.message}`);
      }

      // Create download link
      const url = URL.createObjectURL(data);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      errorService.handle(error, 'Download Document');
      throw error;
    }
  },

  /**
   * Get available document types
   */
  getDocumentTypes(): DocumentType[] {
    return [...DOCUMENT_TYPES];
  }
};
