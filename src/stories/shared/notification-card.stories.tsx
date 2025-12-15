import type { Meta, StoryObj } from "@storybook/react";
import {
  NotificationCard,
  type BaseNotification,
  type NotificationCardProps,
} from "../../components/shared/notification-card";

type DemoNotification = BaseNotification & {
  type?: string;
};

const meta: Meta<typeof NotificationCard<DemoNotification>> = {
  title: "Shared/NotificationCard",
  component: NotificationCard,
  args: {
    notification: {
      id: "1",
      title: "New signup",
      message: "John Doe just created an account.",
      read: false,
      type: "info",
    },
    variant: "info",
  } satisfies Partial<NotificationCardProps<DemoNotification>>,
};

export default meta;

type Story = StoryObj<typeof NotificationCard<DemoNotification>>;

export const Default: Story = {
  render: (args) => (
    <div className="max-w-md">
      <NotificationCard {...args} />
    </div>
  ),
};


