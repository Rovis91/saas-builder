import type { ReactNode } from "react";

interface PageHeaderProps {
  children: ReactNode;
}

/**
 * Base page header component providing consistent styling and layout
 * Following design system rules for spacing and structure
 */
export const PageHeader = ({ children }: PageHeaderProps) => {
  return (
    <div className="bg-background px-6 py-3 relative flex-shrink-0">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      <div className="flex items-center justify-between">
        {children}
      </div>
    </div>
  );
};
