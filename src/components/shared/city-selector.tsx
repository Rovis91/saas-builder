import React, { useState, useEffect, useCallback } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';

/**
 * Generic item interface - extend this in your project with specific fields
 */
export interface SelectableItem {
  id: string | number;
  [key: string]: any;
}

/**
 * Configuration for labels and text displayed in the component
 */
export interface MultiSelectLabels {
  addButton?: string;
  searchPlaceholder?: string;
  searchingText?: string;
  noResultsText?: string;
  usageText?: (current: number, max: number) => string;
  removeAriaLabel?: (item: string) => string;
}

/**
 * Props for the MultiSelectSearchSelector component
 */
export interface MultiSelectSearchSelectorProps<T extends SelectableItem> {
  /** Currently selected items */
  value: T[];
  
  /** Callback when selection changes */
  onChange: (items: T[]) => void;
  
  /** Maximum number of items that can be selected */
  maxItems: number;
  
  /** Async function to search for items - receives search query, returns matching items */
  searchService: (query: string) => Promise<T[]>;
  
  /** Function to generate a unique key for each item */
  getItemKey: (item: T) => string;
  
  /** Function to render the display label for an item */
  renderItemLabel: (item: T) => React.ReactNode;
  
  /** Function to render item details in the dropdown (optional, defaults to renderItemLabel) */
  renderItemDetails?: (item: T) => React.ReactNode;
  
  /** Minimum characters required before search is triggered */
  minSearchLength?: number;
  
  /** Disable the selector */
  disabled?: boolean;
  
  /** Custom labels and text */
  labels?: MultiSelectLabels;
  
  /** Custom class name for the container */
  className?: string;
  
  /** Show usage indicator (X / Y items) */
  showUsageIndicator?: boolean;
}

/**
 * Default labels
 */
const defaultLabels: Required<MultiSelectLabels> = {
  addButton: 'Add',
  searchPlaceholder: 'Search...',
  searchingText: 'Searching...',
  noResultsText: 'No results found',
  usageText: (current, max) => `${current} / ${max} selected`,
  removeAriaLabel: (item) => `Remove ${item}`,
};

/**
 * MultiSelectSearchSelector - A reusable component for selecting multiple items with search
 * 
 * Features:
 * - Server-side search with async service
 * - Maximum item limit
 * - Duplicate prevention
 * - Accessible UI with ARIA labels
 * - Fully customizable rendering and labels
 * 
 * @example
 * ```tsx
 * <MultiSelectSearchSelector
 *   value={selectedCities}
 *   onChange={setSelectedCities}
 *   maxItems={5}
 *   searchService={searchCities}
 *   getItemKey={(city) => `${city.id}-${city.zipcode}`}
 *   renderItemLabel={(city) => `${city.name} (${city.zipcode})`}
 * />
 * ```
 */
export function MultiSelectSearchSelector<T extends SelectableItem>({
  value = [],
  onChange,
  maxItems,
  searchService,
  getItemKey,
  renderItemLabel,
  renderItemDetails,
  minSearchLength = 2,
  disabled = false,
  labels = {},
  className = '',
  showUsageIndicator = true,
}: MultiSelectSearchSelectorProps<T>) {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<T[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  // Merge default labels with custom labels
  const mergedLabels = { ...defaultLabels, ...labels };

  // Use renderItemDetails if provided, otherwise fall back to renderItemLabel
  const getItemDetails = renderItemDetails || renderItemLabel;

  /**
   * Perform server-side search
   */
  const performSearch = useCallback(
    async (query: string) => {
      if (!query.trim()) {
        setSearchResults([]);
        return;
      }

      try {
        setSearchLoading(true);
        const results = await searchService(query);
        setSearchResults(results);
      } catch (error) {
        console.error('[MultiSelectSearchSelector] Search error:', error);
        setSearchResults([]);
      } finally {
        setSearchLoading(false);
      }
    },
    [searchService]
  );

  /**
   * Trigger search when search term changes
   */
  useEffect(() => {
    if (searchTerm.length >= minSearchLength) {
      performSearch(searchTerm);
    } else {
      setSearchResults([]);
    }
  }, [searchTerm, minSearchLength, performSearch]);

  /**
   * Handle item selection
   */
  const handleSelect = (item: T) => {
    // Prevent selection if at limit
    if (value.length >= maxItems) return;

    // Prevent duplicate selection
    const itemKey = getItemKey(item);
    if (value.some((existing) => getItemKey(existing) === itemKey)) return;

    onChange([...value, item]);
    setOpen(false);
    setSearchTerm('');
  };

  /**
   * Handle item removal
   */
  const handleRemove = (itemToRemove: T) => {
    const itemKey = getItemKey(itemToRemove);
    onChange(value.filter((item) => getItemKey(item) !== itemKey));
  };

  /**
   * Check if an item is currently selected
   */
  const isItemSelected = (item: T): boolean => {
    const itemKey = getItemKey(item);
    return value.some((existing) => getItemKey(existing) === itemKey);
  };

  return (
    <div className={`w-full ${className}`}>
      {/* Selected items and add button */}
      <div className="flex flex-wrap gap-2 mb-3">
        {value.map((item) => (
          <Badge key={getItemKey(item)} className="pr-1">
            {renderItemLabel(item)}
            {!disabled && (
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-0 ml-2 hover:bg-transparent"
                onClick={() => handleRemove(item)}
                aria-label={mergedLabels.removeAriaLabel(String(renderItemLabel(item)))}
              >
                <X className="h-3 w-3" />
                <span className="sr-only">
                  {mergedLabels.removeAriaLabel(String(renderItemLabel(item)))}
                </span>
              </Button>
            )}
          </Badge>
        ))}

        {/* Add item button - only show if under limit and not disabled */}
        {value.length < maxItems && !disabled && (
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Badge
                variant="outline"
                className="cursor-pointer hover:bg-accent pr-1"
                role="button"
                tabIndex={0}
              >
                <Plus className="h-3 w-3 mr-1" />
                <span className="text-xs">{mergedLabels.addButton}</span>
              </Badge>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="start">
              <div className="p-2">
                <Input
                  placeholder={mergedLabels.searchPlaceholder}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="h-8"
                  autoFocus
                />
              </div>
              <ScrollArea className="h-64" onWheel={(e) => e.stopPropagation()}>
                <div className="p-2 space-y-1">
                  {/* Loading state */}
                  {searchLoading && (
                    <div className="p-2 text-center text-sm text-muted-foreground">
                      {mergedLabels.searchingText}
                    </div>
                  )}

                  {/* No results state */}
                  {!searchLoading &&
                    searchResults.length === 0 &&
                    searchTerm.length >= minSearchLength && (
                      <div className="p-2 text-center text-sm text-muted-foreground">
                        {mergedLabels.noResultsText}
                      </div>
                    )}

                  {/* Search results */}
                  {!searchLoading &&
                    searchResults.map((item) => {
                      const isSelected = isItemSelected(item);
                      return (
                        <div
                          key={getItemKey(item)}
                          className="flex items-center justify-between p-2 rounded-md hover:bg-accent cursor-pointer"
                          onClick={() => handleSelect(item)}
                          role="option"
                          aria-selected={isSelected}
                        >
                          <div className="flex-1">{getItemDetails(item)}</div>
                          {isSelected && (
                            <Check className="h-4 w-4 text-muted-foreground ml-2" />
                          )}
                        </div>
                      );
                    })}
                </div>
              </ScrollArea>
            </PopoverContent>
          </Popover>
        )}
      </div>

      {/* Usage indicator */}
      {showUsageIndicator && (
        <div className="text-sm text-muted-foreground pt-2">
          {mergedLabels.usageText(value.length, maxItems)}
        </div>
      )}
    </div>
  );
}