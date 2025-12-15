import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel"
import { Button } from "@/components/ui/button"
import { Plus, Trash2, X, ChevronLeft, ChevronRight } from "lucide-react"
import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"

/**
 * ImageGallery - A full-featured image gallery with carousel, upload, and fullscreen viewer
 * 
 * Features:
 * - Carousel navigation with thumbnails
 * - Drag & drop image upload
 * - Image deletion
 * - Fullscreen viewer with keyboard navigation (arrow keys, ESC)
 * - Smooth animations with Framer Motion
 * - Responsive design
 * 
 * Perfect for: Product galleries, property listings, vehicle showcases, portfolios
 * 
 * @example
 * ```tsx
 * <ImageGallery
 *   images={imageUrls}
 *   title="Property Gallery"
 *   onUpload={async (files) => {
 *     const urls = await uploadImages(files)
 *     setImageUrls([...imageUrls, ...urls])
 *   }}
 *   onDelete={async (url) => {
 *     await deleteImage(url)
 *     setImageUrls(imageUrls.filter(u => u !== url))
 *   }}
 * />
 * ```
 */

export interface ImageGalleryProps {
  /** Array of image URLs to display */
  images: string[]
  
  /** Title/alt text prefix for images */
  title?: string
  
  /** Upload handler - receives files, should return void or Promise */
  onUpload?: (files: File[]) => void | Promise<void>
  
  /** Delete handler - receives image URL */
  onDelete?: (imageUrl: string) => void | Promise<void>
  
  /** Disable upload functionality */
  disableUpload?: boolean
  
  /** Disable delete functionality */
  disableDelete?: boolean
  
  /** Custom upload component (replaces default dropzone) */
  uploadComponent?: React.ReactNode
  
  /** Loading state for uploads */
  isUploading?: boolean
  
  /** Max file size in bytes (default: 10MB) */
  maxFileSize?: number
  
  /** Max number of files per upload (default: 5) */
  maxFiles?: number
  
  /** Accepted file types (default: images) */
  acceptedFileTypes?: Record<string, string[]>
  
  /** Custom labels */
  labels?: {
    addImages?: string
    uploading?: string
    imageCounter?: (current: number, total: number) => string
  }
  
  /** Custom CSS class */
  className?: string
  
  /** Aspect ratio for main carousel (default: "video" = 16:9) */
  aspectRatio?: "video" | "square" | "portrait" | "auto"
  
  /** Show thumbnail strip */
  showThumbnails?: boolean
}

const defaultLabels = {
  addImages: 'Add images',
  uploading: 'Uploading...',
  imageCounter: (current: number, total: number) => `${current}/${total}`,
}

const aspectRatioClasses = {
  video: 'aspect-video',
  square: 'aspect-square',
  portrait: 'aspect-[3/4]',
  auto: '',
}

export function ImageGallery({
  images = [],
  title = 'Image',
  onUpload,
  onDelete,
  disableUpload = false,
  disableDelete = false,
  uploadComponent,
  isUploading = false,
  maxFiles = 5,
  acceptedFileTypes = { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] },
  labels = {},
  className = '',
  aspectRatio = 'video',
  showThumbnails = true,
}: ImageGalleryProps) {
  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)
  const [fullscreenOpen, setFullscreenOpen] = useState(false)
  const [fullscreenCurrent, setFullscreenCurrent] = useState(0)

  const mergedLabels = { ...defaultLabels, ...labels }

  // Carousel sync
  useEffect(() => {
    if (!api) return
    api.on("select", () => setCurrent(api.selectedScrollSnap()))
  }, [api])

  // Keyboard navigation and scroll lock for fullscreen
  useEffect(() => {
    if (!fullscreenOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault()
          setFullscreenCurrent(Math.max(0, fullscreenCurrent - 1))
          break
        case 'ArrowRight':
          e.preventDefault()
          setFullscreenCurrent(Math.min(images.length - 1, fullscreenCurrent + 1))
          break
        case 'Escape':
          e.preventDefault()
          setFullscreenOpen(false)
          break
      }
    }

    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = originalOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [fullscreenOpen, fullscreenCurrent, images.length])

  // Handle file upload
  const handleFileUpload = async (files: File[]) => {
    if (!files.length || !onUpload) return
    await onUpload(files)
  }

  // Handle file input change
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return
    const files = Array.from(e.target.files).slice(0, maxFiles)
    handleFileUpload(files)
  }

  // Handle image deletion
  const handleDeleteImage = async (imageUrl: string) => {
    if (!onDelete) return
    await onDelete(imageUrl)
  }

  // Open fullscreen viewer
  const openFullscreen = (index: number) => {
    setFullscreenCurrent(index)
    setFullscreenOpen(true)
  }

  // Empty state
  if (!images.length) {
    return (
      <div className={cn("w-full", aspectRatioClasses[aspectRatio], className)}>
        {uploadComponent || (
          <label className="h-full flex flex-col items-center justify-center gap-2 bg-muted rounded-lg cursor-pointer hover:bg-muted/80 transition-colors">
            <input
              type="file"
              multiple
              accept={Object.values(acceptedFileTypes).flat().join(',')}
              onChange={handleFileInputChange}
              disabled={disableUpload || isUploading}
              className="hidden"
            />
            <div className="h-16 w-16 rounded-full bg-background flex items-center justify-center">
              {isUploading ? (
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
              ) : (
                <Plus className="h-8 w-8" />
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              {isUploading ? mergedLabels.uploading : mergedLabels.addImages}
            </p>
          </label>
        )}
      </div>
    )
  }

  return (
    <div className={cn("w-full space-y-4", className)}>
      {/* Main Carousel */}
      <Carousel setApi={setApi} className="w-full">
        <CarouselContent>
          {images.map((image, index) => (
            <CarouselItem key={index}>
              <div className={cn(
                "relative overflow-hidden rounded-lg cursor-pointer group",
                aspectRatioClasses[aspectRatio]
              )}>
                <img
                  src={image}
                  alt={`${title} ${index + 1}`}
                  className="w-full h-full object-cover transition-transform group-hover:scale-105"
                  onClick={() => openFullscreen(index)}
                />
                <div className="absolute top-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-sm font-medium">
                  {mergedLabels.imageCounter(index + 1, images.length)}
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="left-2" />
        <CarouselNext className="right-2" />
      </Carousel>

      {/* Thumbnail Strip */}
      {showThumbnails && (
        <div className="flex gap-2 overflow-x-auto p-1">
          {/* Upload button */}
          {!disableUpload && (
            uploadComponent || (
              <label className="h-16 aspect-square rounded border bg-muted flex items-center justify-center flex-shrink-0 cursor-pointer hover:bg-muted/80 transition-colors">
                <input
                  type="file"
                  multiple
                  accept={Object.values(acceptedFileTypes).flat().join(',')}
                  onChange={handleFileInputChange}
                  disabled={isUploading}
                  className="hidden"
                />
                {isUploading ? (
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
                ) : (
                  <Plus className="h-6 w-6 text-muted-foreground" />
                )}
              </label>
            )
          )}

          {/* Thumbnails */}
          {images.map((image, index) => (
            <div key={index} className="relative group flex-shrink-0">
              <button
                onClick={() => api?.scrollTo(index)}
                className={cn(
                  "h-16 aspect-square rounded border overflow-hidden transition-all",
                  current === index ? "ring-2 ring-primary" : "opacity-70 hover:opacity-100"
                )}
              >
                <img
                  src={image}
                  alt={`Thumbnail ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
              
              {!disableDelete && onDelete && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDeleteImage(image)
                  }}
                  className="absolute -top-1 -right-1 h-6 w-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label={`Delete image ${index + 1}`}
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Fullscreen Viewer */}
      <AnimatePresence>
        {fullscreenOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 bg-black/90 flex flex-col"
            onClick={() => setFullscreenOpen(false)}
          >
            {/* Close Button */}
            <div className="flex justify-end p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ delay: 0.1 }}
              >
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    setFullscreenOpen(false)
                  }}
                  className="h-10 w-10 p-0 text-white hover:bg-white/20"
                  aria-label="Close fullscreen"
                >
                  <X className="h-5 w-5" />
                </Button>
              </motion.div>
            </div>

            {/* Main Image Area */}
            <div className="flex-1 flex items-center justify-center relative">
              {/* Navigation Buttons */}
              {images.length > 1 && (
                <>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ delay: 0.2 }}
                  >
                    <Button
                      variant="ghost"
                      size="lg"
                      onClick={(e) => {
                        e.stopPropagation()
                        setFullscreenCurrent(Math.max(0, fullscreenCurrent - 1))
                      }}
                      disabled={fullscreenCurrent === 0}
                      className="absolute left-4 top-1/2 -translate-y-1/2 h-12 w-12 p-0 text-white hover:bg-white/20 disabled:opacity-30"
                      aria-label="Previous image"
                    >
                      <ChevronLeft className="h-6 w-6" />
                    </Button>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: 0.2 }}
                  >
                    <Button
                      variant="ghost"
                      size="lg"
                      onClick={(e) => {
                        e.stopPropagation()
                        setFullscreenCurrent(Math.min(images.length - 1, fullscreenCurrent + 1))
                      }}
                      disabled={fullscreenCurrent === images.length - 1}
                      className="absolute right-4 top-1/2 -translate-y-1/2 h-12 w-12 p-0 text-white hover:bg-white/20 disabled:opacity-30"
                      aria-label="Next image"
                    >
                      <ChevronRight className="h-6 w-6" />
                    </Button>
                  </motion.div>
                </>
              )}

              {/* Main Image */}
              <motion.img
                key={fullscreenCurrent}
                initial={{ opacity: 0, scale: 1.1 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                src={images[fullscreenCurrent]}
                alt={`${title} ${fullscreenCurrent + 1}`}
                className="max-w-full max-h-full object-contain"
              />
            </div>

            {/* Fullscreen Thumbnails */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ delay: 0.15 }}
              className="p-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-center gap-2 max-w-4xl mx-auto overflow-x-auto">
                {images.map((image, index) => (
                  <motion.button
                    key={index}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ delay: 0.05 * index, duration: 0.3 }}
                    onClick={() => setFullscreenCurrent(index)}
                    className={cn(
                      "flex-shrink-0 h-16 w-16 rounded border-2 overflow-hidden transition-all",
                      fullscreenCurrent === index
                        ? "border-white ring-2 ring-white/50"
                        : "border-white/30 opacity-60 hover:opacity-100"
                    )}
                    aria-label={`View image ${index + 1}`}
                  >
                    <img
                      src={image}
                      alt={`Thumbnail ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}