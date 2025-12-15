import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import type { LucideIcon } from "lucide-react"

/**
 * EntityCard - A reusable card component for displaying entity information (customers, users, contacts, etc.)
 * 
 * Features:
 * - Compact and full view modes
 * - Customizable metadata fields with icons
 * - Category/status badge support
 * - Avatar with auto-generated initials
 * - Click handling for navigation
 * 
 * @example
 * ```tsx
 * // Customer card
 * <EntityCard
 *   name="John Doe"
 *   subtitle="john@example.com"
 *   badge={{ label: "Premium", variant: "default" }}
 *   metadata={[
 *     { icon: Mail, value: "john@example.com" },
 *     { icon: Phone, value: "+1234567890" }
 *   ]}
 *   onClick={() => navigate('/customer/123')}
 * />
 * 
 * // Compact mode
 * <EntityCard
 *   name="Jane Smith"
 *   subtitle="jane@example.com"
 *   badge={{ label: "Active" }}
 *   compact
 * />
 * ```
 */

export interface EntityBadge {
  label: string
  variant?: "default" | "secondary" | "destructive" | "outline"
  className?: string
}

export interface EntityMetadata {
  icon: LucideIcon
  value: string
  hide?: boolean
}

export interface EntityCardProps {
  /** Primary display name */
  name: string
  
  /** Secondary text (email, subtitle, etc.) */
  subtitle?: string
  
  /** Optional badge to display category/status */
  badge?: EntityBadge
  
  /** Array of metadata fields with icons (only shown in full mode) */
  metadata?: EntityMetadata[]
  
  /** Custom avatar URL (if not provided, initials are used) */
  avatarUrl?: string
  
  /** Custom initials (if not provided, generated from name) */
  initials?: string
  
  /** Click handler */
  onClick?: () => void
  
  /** Show compact version (single row) */
  compact?: boolean
  
  /** Custom CSS class */
  className?: string
  
  /** Data attribute for testing */
  testId?: string
}

export function EntityCard({
  name,
  subtitle,
  badge,
  metadata = [],
  avatarUrl,
  initials,
  onClick,
  compact = false,
  className = "",
  testId = "entity-card"
}: EntityCardProps) {
  // Generate initials from name if not provided
  const displayInitials = initials || name
    .split(' ')
    .map(n => n.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2)

  // Filter out hidden metadata
  const visibleMetadata = metadata.filter(m => !m.hide)

  // Compact mode: single row layout
  if (compact) {
    return (
      <Card
        className={`cursor-pointer hover:bg-accent transition-colors ${className}`}
        onClick={onClick}
        data-cy={testId}
      >
        <CardContent className="p-3">
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              {avatarUrl ? (
                <img src={avatarUrl} alt={name} />
              ) : (
                <AvatarFallback className="text-xs">{displayInitials}</AvatarFallback>
              )}
            </Avatar>
            
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">{name}</p>
              {subtitle && (
                <p className="text-xs text-muted-foreground truncate">{subtitle}</p>
              )}
            </div>
            
            {badge && (
              <Badge
                variant={badge.variant || "secondary"}
                className={`text-xs ${badge.className || ''}`}
              >
                {badge.label}
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  // Full mode: expanded layout with metadata
  return (
    <Card
      className={`cursor-pointer hover:bg-accent transition-colors ${className}`}
      onClick={onClick}
      data-cy={testId}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <Avatar>
            {avatarUrl ? (
              <img src={avatarUrl} alt={name} />
            ) : (
              <AvatarFallback>{displayInitials}</AvatarFallback>
            )}
          </Avatar>
          
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg truncate">{name}</CardTitle>
            {badge && (
              <Badge
                variant={badge.variant || "secondary"}
                className={`mt-1 ${badge.className || ''}`}
              >
                {badge.label}
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>

      {visibleMetadata.length > 0 && (
        <CardContent className="space-y-3">
          {visibleMetadata.map((item, index) => {
            const Icon = item.icon
            return (
              <div key={index} className="flex items-center gap-2 text-sm">
                <Icon className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="truncate">{item.value}</span>
              </div>
            )
          })}
        </CardContent>
      )}
    </Card>
  )
}

/**
 * EntityListItem - Alias for compact EntityCard
 * Use this for list views where space is limited
 */
export function EntityListItem(props: Omit<EntityCardProps, 'compact'>) {
  return <EntityCard {...props} compact />
}