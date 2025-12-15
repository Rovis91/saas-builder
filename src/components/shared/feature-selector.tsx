import React, { useState, useMemo } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';

/**
 * TagSelector - A flexible tag/label selector with search, suggestions, and custom tag creation
 * 
 * Features:
 * - Predefined tag suggestions
 * - Search/filter tags
 * - Create custom tags on Enter
 * - Visual feedback for selected tags
 * - Duplicate prevention
 * 
 * Perfect for: Features, skills, categories, keywords, attributes, filters
 * 
 * @example
 * ```tsx
 * // Property features
 * <TagSelector
 *   value={features}
 *   onChange={setFeatures}
 *   suggestions={['Air Conditioning', 'Pool', 'Garage']}
 *   placeholder="Add a feature..."
 *   addLabel="Add Feature"
 * />
 * 
 * // Skills selector
 * <TagSelector
 *   value={skills}
 *   onChange={setSkills}
 *   suggestions={['React', 'TypeScript', 'Node.js']}
 *   allowCustom={false}  // Only allow predefined tags
 *   maxTags={10}
 * />
 * ```
 */

export interface TagSelectorProps {
  /** Currently selected tags */
  value: string[]
  
  /** Callback when tags change */
  onChange: (tags: string[]) => void
  
  /** Predefined tag suggestions */
  suggestions?: string[]
  
  /** Allow creating custom tags (press Enter) */
  allowCustom?: boolean
  
  /** Maximum number of tags allowed */
  maxTags?: number
  
  /** Minimum search length to show results */
  minSearchLength?: number
  
  /** Transform tag before adding (e.g., lowercase, normalize) */
  transformTag?: (tag: string) => string
  
  /** Render tag display (default: replace _ with space) */
  renderTag?: (tag: string) => string
  
  /** Disable the selector */
  disabled?: boolean
  
  /** Custom labels */
  labels?: {
    addButton?: string
    placeholder?: string
    pressEnterHint?: (term: string) => string
    noResults?: string
    maxReached?: string
  }
  
  /** Custom CSS class */
  className?: string
  
  /** Data attribute for testing */
  testId?: string
}

const defaultLabels = {
  addButton: 'Add',
  placeholder: 'Search or type to add...',
  pressEnterHint: (term: string) => `Press Enter to add "${term}"`,
  noResults: 'No matching tags',
  maxReached: 'Maximum tags reached',
}

const defaultTransformTag = (tag: string): string => 
  tag.trim().toLowerCase().replace(/\s+/g, '_')

const defaultRenderTag = (tag: string): string => 
  tag.replace(/_/g, ' ')

export function TagSelector({
  value = [],
  onChange,
  suggestions = [],
  allowCustom = true,
  maxTags,
  minSearchLength = 0,
  transformTag = defaultTransformTag,
  renderTag = defaultRenderTag,
  disabled = false,
  labels = {},
  className = '',
  testId = 'tag-selector',
}: TagSelectorProps) {
  const [open, setOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  const mergedLabels = { ...defaultLabels, ...labels }
  const isAtMaxTags = maxTags ? value.length >= maxTags : false

  // Filter suggestions based on search term
  const filteredSuggestions = useMemo(() => {
    if (!searchTerm || searchTerm.length < minSearchLength) {
      return suggestions
    }
    const lowerSearch = searchTerm.toLowerCase()
    return suggestions.filter(tag =>
      tag.toLowerCase().includes(lowerSearch) ||
      renderTag(tag).toLowerCase().includes(lowerSearch)
    )
  }, [searchTerm, suggestions, minSearchLength, renderTag])

  // Check if search term can be added as custom tag
  const canAddCustomTag = useMemo(() => {
    if (!allowCustom || !searchTerm.trim()) return false
    const normalized = transformTag(searchTerm)
    return !value.includes(normalized) && !suggestions.includes(normalized)
  }, [allowCustom, searchTerm, value, suggestions, transformTag])

  // Handle Enter key to add custom tag
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && canAddCustomTag && !isAtMaxTags) {
      e.preventDefault()
      const normalizedTag = transformTag(searchTerm)
      onChange([...value, normalizedTag])
      setOpen(false)
      setSearchTerm('')
    }
  }

  // Handle selecting a suggested tag
  const handleSelectTag = (tag: string) => {
    if (value.includes(tag) || isAtMaxTags) return
    onChange([...value, tag])
    setOpen(false)
    setSearchTerm('')
  }

  // Handle removing a tag
  const handleRemove = (tagToRemove: string) => {
    onChange(value.filter(tag => tag !== tagToRemove))
  }

  return (
    <div className={`w-full ${className}`} data-cy={testId}>
      <div className="flex flex-wrap gap-2 mb-3">
        {/* Selected tags */}
        {value.map(tag => (
          <Badge 
            key={tag} 
            className="px-2 py-1 text-xs" 
            data-cy={`${testId}-badge`}
          >
            <span className="mr-1">{renderTag(tag)}</span>
            {!disabled && (
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-0 hover:bg-transparent"
                onClick={() => handleRemove(tag)}
                data-cy={`${testId}-remove`}
                aria-label={`Remove ${renderTag(tag)}`}
              >
                <X className="h-3 w-3" />
                <span className="sr-only">Remove {renderTag(tag)}</span>
              </Button>
            )}
          </Badge>
        ))}

        {/* Add tag button */}
        {!disabled && !isAtMaxTags && (
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Badge 
                variant="outline" 
                className="cursor-pointer hover:bg-accent px-2 py-1 text-xs"
                data-cy={`${testId}-add-button`}
                role="button"
                tabIndex={0}
              >
                <Plus className="h-3 w-3 mr-1" />
                <span>{mergedLabels.addButton}</span>
              </Badge>
            </PopoverTrigger>
            <PopoverContent 
              className="w-80 p-0" 
              align="start"
              data-cy={`${testId}-popover`}
            >
              <div className="p-2">
                <Input
                  placeholder={mergedLabels.placeholder}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="h-8"
                  data-cy={`${testId}-input`}
                  autoFocus
                />
              </div>
              
              <ScrollArea className="h-64">
                <div className="p-2 space-y-1">
                  {/* Suggested tags */}
                  {filteredSuggestions.map(tag => {
                    const isSelected = value.includes(tag)
                    return (
                      <div
                        key={tag}
                        className="flex items-center justify-between p-2 rounded-md hover:bg-accent cursor-pointer"
                        onClick={() => !isSelected && handleSelectTag(tag)}
                        data-cy={`${testId}-item`}
                        role="option"
                        aria-selected={isSelected}
                      >
                        <span className="text-sm">{renderTag(tag)}</span>
                        {isSelected && (
                          <Check 
                            className="h-4 w-4 text-muted-foreground" 
                            data-cy={`${testId}-check`}
                          />
                        )}
                      </div>
                    )
                  })}

                  {/* Custom tag hint */}
                  {allowCustom && 
                   searchTerm.length >= minSearchLength && 
                   filteredSuggestions.length === 0 && 
                   canAddCustomTag && (
                    <div className="p-2 text-center text-sm text-muted-foreground">
                      {mergedLabels.pressEnterHint(searchTerm.trim())}
                    </div>
                  )}

                  {/* No results */}
                  {searchTerm.length >= minSearchLength && 
                   filteredSuggestions.length === 0 && 
                   !canAddCustomTag && (
                    <div className="p-2 text-center text-sm text-muted-foreground">
                      {mergedLabels.noResults}
                    </div>
                  )}
                </div>
              </ScrollArea>
            </PopoverContent>
          </Popover>
        )}

        {/* Max tags indicator */}
        {isAtMaxTags && (
          <span className="text-xs text-muted-foreground self-center">
            {mergedLabels.maxReached}
          </span>
        )}
      </div>
    </div>
  )
}