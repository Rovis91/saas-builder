import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/**
 * MetricCard - Compact, reusable card for displaying a single KPI/metric.
 *
 * Features:
 * - Icon + label + primary value
 * - Optional trend indicator (positive/negative)
 * - Optional tooltip with extra context
 *
 * @example
 * ```tsx
 * import { TrendingUp } from "lucide-react";
 *
 * <MetricCard
 *   title="MRR"
 *   value="€12,450"
 *   icon={TrendingUp}
 *   trend={{ value: 8.4, isPositive: true }}
 *   tooltipContent="Monthly recurring revenue compared to last month."
 * />
 * ```
 */
export interface MetricCardProps {
  title: string;
  value: string | ReactNode;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  tooltipContent?: ReactNode;
  "data-testid"?: string;
}

export const MetricCard = ({
  title,
  value,
  icon: Icon,
  trend,
  tooltipContent,
  "data-testid": testId
}: MetricCardProps) => {
  const cardContent = (
    <Card data-testid={testId} className="p-3 md:p-6">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 md:pb-2 p-0">
        <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-3 w-3 md:h-4 md:w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="p-0 pt-1">
        <div className="flex items-end gap-2">
          <div data-testid="metric-value" className="text-xl md:text-2xl font-bold">{value}</div>
          {trend && (
            <div data-testid="trend-indicator" className={`text-xs font-medium ${
              trend.isPositive ? 'text-green-600' : 'text-red-600'
            }`}>
              {trend.isPositive ? '+' : ''}{trend.value}%
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  if (tooltipContent) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            {cardContent}
          </TooltipTrigger>
          <TooltipContent>
            {tooltipContent}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return cardContent;
};
