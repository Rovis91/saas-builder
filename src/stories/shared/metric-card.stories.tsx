import type { Meta, StoryObj } from "@storybook/react";
import { TrendingUp } from "lucide-react";
import { MetricCard, type MetricCardProps } from "../../components/shared/metric-card";

const meta: Meta<typeof MetricCard> = {
  title: "Shared/MetricCard",
  component: MetricCard,
  args: {
    title: "Monthly Recurring Revenue",
    value: "$12,450",
    icon: TrendingUp,
    trend: {
      value: 8.4,
      isPositive: true,
    },
  } satisfies Partial<MetricCardProps>,
};

export default meta;

type Story = StoryObj<typeof MetricCard>;

export const Default: Story = {
  args: {},
};


