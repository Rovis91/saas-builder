import type React from "react"
import { motion } from "framer-motion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Eye, Home, MapPin, MoreVertical, Trash2 } from "lucide-react"

/**
 * Generic feature displayed in the footer row (previously rooms/surface/etc.).
 */
export interface ProductFeature {
  id: string | number
  icon: React.ComponentType<{ className?: string }>
  value: number | string
  "data-cy"?: string
}

export interface ProductStatusOption {
  id: string
  label: string
}

/**
 * ProductCard data model - generic version of the original EstateCard entity.
 */
export interface ProductCardData {
  id: string | number
  title: string
  address?: string
  /**
   * Optional secondary label shown in content area (was derived from estate type/status).
   */
  subtitle?: string
  /**
   * Main image URL to display.
   */
  imageUrl?: string
  /**
   * Small badge shown in the top-left of the image (e.g. type/category).
   */
  typeLabel?: string
  /**
   * Optional status badge below the type badge (e.g. "Available", "Pending").
   */
  statusLabel?: string
  /**
   * Optional extra badge on image (e.g. energy rating).
   */
  dpeLabel?: string
  /**
   * Price or main numeric value.
   */
  price?: number | string
  /**
   * Suffix displayed after the price (e.g. "/ month").
   */
  priceSuffix?: string
  /**
   * Highlight as "new" (keeps the original shimmer effect).
   */
  isNew?: boolean
  /**
   * Style the card as off-market/disabled.
   */
  isOffMarket?: boolean
  /**
   * Whether there is a special event today (shows pulsing badge).
   */
  hasEventToday?: boolean
  /**
   * Optional features displayed in the footer row.
   */
  features?: ProductFeature[]
  /**
   * Currently selected status id, used to disable the active option in the menu.
   */
  currentStatusId?: string
}

export interface ProductCardProps {
  item: ProductCardData
  statusOptions?: ProductStatusOption[]
  onViewDetails?: (item: ProductCardData) => void
  onChangeStatus?: (newStatusId: string) => void
  onDelete?: () => void
}

const formatPrice = (price: number | string | undefined) => {
  if (price == null) return ""
  if (typeof price === "number") {
    return price.toLocaleString("fr-FR", {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
    })
  }
  return price
}

export function ProductCard({
  item,
  statusOptions = [],
  onViewDetails,
  onChangeStatus,
  onDelete,
}: ProductCardProps) {
  const {
    title,
    address,
    subtitle,
    imageUrl,
    typeLabel,
    statusLabel,
    dpeLabel,
    price,
    priceSuffix,
    isNew,
    isOffMarket,
    hasEventToday,
    features = [],
    currentStatusId,
  } = item

  const handleStopPropagation =
    (callback?: () => void) =>
    (e: React.MouseEvent) => {
      e.stopPropagation()
      callback?.()
    }

  const offMarketClasses = isOffMarket
    ? "border-amber-500 bg-amber-50/50 dark:bg-amber-950/20"
    : ""

  const FeatureDetail = ({
    "data-cy": dataCy,
    icon: Icon,
    value,
  }: {
    "data-cy"?: string
    icon: React.ComponentType<{ className?: string }>
    value: number | string
  }) => (
    <div data-cy={dataCy} className="flex items-center gap-1 min-w-0 flex-shrink-0">
      <span className="text-sm truncate min-w-0">{value}</span>
      <Icon className="h-3 w-3 flex-shrink-0" />
    </div>
  )

  return (
    <motion.div
      data-cy="product-card"
      className={`relative w-full max-w-full overflow-hidden flex flex-col rounded-xl border bg-card transition-colors ${
        isOffMarket ? `border-3 ${offMarketClasses}` : "hover:bg-accent/50"
      } ${
        onViewDetails
          ? "cursor-pointer focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          : ""
      }`}
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.2 }}
      role={onViewDetails ? "button" : undefined}
      tabIndex={onViewDetails ? 0 : undefined}
      onClick={onViewDetails ? () => onViewDetails(item) : undefined}
      onKeyDown={
        onViewDetails
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                onViewDetails(item)
              }
            }
          : undefined
      }
      aria-label={onViewDetails ? `View details of ${title}` : undefined}
    >
      {isNew && (
        <motion.div
          data-cy="new-animation"
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent rounded-xl pointer-events-none z-10"
          animate={{ x: ["-100%", "100%"] }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
        />
      )}

      {/* Image Section */}
      <div
        data-cy="image-section"
        className="relative aspect-[4/3] w-full overflow-hidden bg-muted"
      >
        {imageUrl ? (
          <img
            data-cy="product-image"
            src={imageUrl}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          />
        ) : (
          <div
            data-cy="image-placeholder"
            className="flex items-center justify-center h-full w-full"
          >
            <Home className="h-16 w-16 text-muted-foreground" />
          </div>
        )}

        {/* Badges */}
        {typeLabel && (
          <Badge
            data-cy="type-badge"
            className="absolute left-2 top-2 bg-background/90 text-foreground border"
          >
            {typeLabel}
          </Badge>
        )}

        {statusLabel && (
          <Badge
            data-cy="status-badge"
            className="absolute left-2 top-9 bg-secondary text-secondary-foreground border"
          >
            {statusLabel}
          </Badge>
        )}

        {dpeLabel && (
          <Badge
            data-cy="dpe-badge"
            className="absolute left-2 top-16 bg-primary text-primary-foreground border-0"
          >
            {dpeLabel}
          </Badge>
        )}

        {hasEventToday && (
          <Badge
            data-cy="event-badge"
            className="absolute left-1/2 top-2 -translate-x-1/2 bg-destructive text-destructive-foreground border-0 animate-pulse font-semibold"
          >
            Event
          </Badge>
        )}
      </div>

      {/* Content Section */}
      <div
        data-cy="content-section"
        className={`flex-1 px-4 py-3 space-y-2 min-h-0 ${
          isOffMarket ? "bg-amber-50/30 dark:bg-amber-950/10" : ""
        }`}
      >
        {/* Title */}
        <h3
          data-cy="product-title"
          className="text-lg font-semibold line-clamp-2 min-h-[2.5rem] leading-tight"
        >
          {title}
        </h3>

        {/* Address / subtitle */}
        {(address || subtitle) && (
          <div
            data-cy="product-address"
            className="flex items-start gap-1 text-sm min-w-0"
          >
            {address && <MapPin className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />}
            <span className="line-clamp-2 min-w-0 leading-tight">
              {address || subtitle}
            </span>
          </div>
        )}

        {/* Price */}
        {price != null && (
          <div className="flex items-center gap-2 min-w-0">
            <p
              data-cy="product-price"
              className="text-lg font-bold truncate min-w-0"
            >
              {formatPrice(price)}
              {priceSuffix && (
                <span className="text-sm font-normal ml-1 flex-shrink-0">
                  {priceSuffix}
                </span>
              )}
            </p>
          </div>
        )}
      </div>

      {/* Footer Section */}
      <div
        data-cy="footer-section"
        className={`flex items-center justify-between gap-2 border-t pl-4 pr-2 py-3 min-w-0 ${
          isOffMarket
            ? "border-amber-200 bg-amber-50/30 dark:border-amber-800 dark:bg-amber-950/20"
            : "border-border"
        }`}
      >
        {/* Features */}
        <div
          data-cy="product-features"
          className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden"
        >
          {features.map((feature) => (
            <FeatureDetail
              key={feature.id}
              data-cy={feature["data-cy"]}
              icon={feature.icon}
              value={feature.value}
            />
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-0 flex-shrink-0">
          <Button
            data-cy="view-button"
            variant="ghost"
            size="sm"
            aria-label={`View details of ${title}`}
            onClick={handleStopPropagation(() => onViewDetails?.(item))}
            className="focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 h-8 w-8 p-0"
          >
            <Eye className="h-4 w-4" />
          </Button>

          {statusOptions.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  data-testid="card-menu"
                  data-cy="dropdown-trigger"
                  variant="ghost"
                  size="sm"
                  aria-label={`Options for ${title}`}
                  className="focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 h-8 w-8 p-0"
                >
                  <MoreVertical className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                data-testid="card-menu-dropdown"
                align="end"
              >
                {statusOptions.map((status) => (
                  <DropdownMenuItem
                    key={status.id}
                    onClick={handleStopPropagation(() =>
                      onChangeStatus?.(status.id),
                    )}
                    className="focus-visible:bg-accent focus-visible:text-accent-foreground"
                    disabled={status.id === currentStatusId}
                  >
                    {status.label}
                  </DropdownMenuItem>
                ))}
                {onDelete && (
                  <DropdownMenuItem
                    onClick={handleStopPropagation(() => onDelete?.())}
                    className="text-destructive focus:text-destructive focus:bg-destructive/10"
                    aria-label={`Delete ${title}`}
                  >
                    <Trash2 className="h-3 w-3 mr-2" />
                    Delete
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </motion.div>
  )
}
