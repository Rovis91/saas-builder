import type { Meta, StoryObj } from "@storybook/react";
import { ThemeProvider } from "@/provider/theme-provider";
import { ThemeToggle } from "../../components/shared/theme-toggle";

const meta: Meta<typeof ThemeToggle> = {
  title: "Shared/ThemeToggle",
  component: ThemeToggle,
  decorators: [
    (Story) => (
      <ThemeProvider>
        <div className="p-4">
          <Story />
        </div>
      </ThemeProvider>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof ThemeToggle>;

export const Default: Story = {};


