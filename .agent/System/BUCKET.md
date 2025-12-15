# Supabase Storage Bucket Architecture

This template uses Supabase Storage for file management with PostgreSQL database integration. Files are stored in dedicated buckets (images, documents) with a consistent hierarchical structure and security model.

## Storage Buckets

### Images Bucket (`images`)
- **Purpose**: Generic images (e.g. product, property, avatar images)
- **File types**: PNG, JPG, JPEG, WebP (template does not enforce this in SQL)
- **Naming**: Typically UUID-based (`{uuid}.{extension}`) or `{userId}/{entityId}/{uuid}.{ext}`
- **Access**: Private bucket, access controlled by RLS; clients should use signed URLs.

### Documents Bucket (`documents`)
- **Purpose**: Generic documents related to user-owned entities
- **File types**: PDF, Word, Excel, images, archives (no strict enforcement in SQL)
- **Naming**: Flexible; recommended pattern `{userId}/{entityId}/{type}_{originalName}_{timestamp}.{extension}`
- **Access**: Private bucket, access controlled by RLS; clients can expose public URLs selectively.

## Storage Structure

Files are typically stored with hierarchical paths: `{bucket}/{userId}/{entityId}/{filename}`

- `bucket`: Storage bucket name (`images` or `documents`)
- `userId`: Owner user UUID for access control and data isolation
- `entityId`: Product, customer, or other entity UUID
- `filename`: Unique filename (UUID for images, structured for documents)

## Database Integration

Files are managed dynamically from storage buckets. The base template keeps this layer
schema-agnostic; you are expected to wire your own services:

- **Dynamic loading**: Files discovered via bucket `list()` operations
- **Metadata parsing**: Optional – can be inferred from path/filename conventions
- **URL management**: Use signed URLs for private access; expose only when needed
- **Database coupling**: This template does not persist file metadata in SQL by default

## Service Layer

The template is designed so you can plug in your own services. A common pattern is:

- `image.service.ts`:
  - `getEntityImages()`: List and generate signed URLs for entity images
  - `uploadImage()`: Upload with UUID naming and optional path scoping by `userId` / `entityId`
  - `deleteImage()`: Remove Supabase-hosted images from storage
- `document.service.ts`:
  - `getEntityDocuments()`: List and parse metadata for entity documents
  - `uploadDocument()`: Upload with structured naming and type validation
  - `deleteDocument()`: Remove documents from storage
  - `downloadDocument()`: Download files with proper naming

## Bucket Configuration

Both buckets are configured identically:

- **Privacy**: Private (access controlled by RLS policies)
- **File size limit**: 10MB per file
- **MIME type restrictions**: Enforced at bucket level
- **Cache control**: 3600 seconds (1 hour)
- **Overwrite protection**: `upsert: false` prevents accidental overwrites

## Security Model

Row Level Security (RLS) policies enforce agency-based isolation:

```sql
-- Policy applies to both images and documents buckets
CREATE POLICY "Authenticated agents agency file access" ON storage.objects
FOR ALL USING (
  bucket_id IN ('images', 'documents')
  AND auth.role() = 'authenticated'
  AND (storage.foldername(name))[1] IN (
    SELECT agency_id::text
    FROM agents
    WHERE id = auth.uid()
  )
)
```

**Access Control:**
- Agents can only access files in their agency's folder
- Authentication required for all operations
- Folder-based permissions prevent cross-agency access
- Public access blocked at bucket level
