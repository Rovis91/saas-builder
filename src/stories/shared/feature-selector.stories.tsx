import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { TagSelector, type TagSelectorProps } from "../../components/shared/feature-selector";

const meta: Meta<typeof TagSelector> = {
  title: "Shared/TagSelector",
  component: TagSelector,
  args: {
    suggestions: ["balcony", "garden", "garage", "pool", "elevator"],
    allowCustom: true,
    maxTags: 5,
    minSearchLength: 0,
    labels: {
      addButton: "Add feature",
      placeholder: "Search or type a feature...",
    },
  } satisfies Partial<TagSelectorProps>,
};

export default meta;

type Story = StoryObj<typeof TagSelector>;

export const Default: Story = {
  render: (args) => {
    const [value, setValue] = useState<string[]>(["balcony", "garden"]);

    return (
      <div className="max-w-md">
        <TagSelector
          {...args}
          value={value}
          onChange={setValue}
        />
      </div>
    );
  },
};


