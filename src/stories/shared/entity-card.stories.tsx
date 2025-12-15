import type { Meta, StoryObj } from "@storybook/react";
import { Mail, Phone } from "lucide-react";
import { EntityCard, EntityListItem, type EntityCardProps } from "../../components/shared/entity-card";

const meta: Meta<typeof EntityCard> = {
  title: "Shared/EntityCard",
  component: EntityCard,
  args: {
    name: "John Doe",
    subtitle: "john.doe@example.com",
    badge: { label: "Premium", variant: "default" },
    metadata: [
      { icon: Mail, value: "john.doe@example.com" },
      { icon: Phone, value: "+33 6 12 34 56 78" },
    ],
  } satisfies Partial<EntityCardProps>,
};

export default meta;

type Story = StoryObj<typeof EntityCard>;

export const Default: Story = {};

export const CompactListItem: Story = {
  render: (args) => (
    <div className="space-y-2 max-w-md">
      <EntityListItem {...args} />
      <EntityListItem
        {...args}
        name="Jane Smith"
        subtitle="jane.smith@example.com"
      />
    </div>
  ),
};


