import type { Meta, StoryObj } from "@storybook/react";
import { LoginForm } from "../../components/auth/login-form";

/**
 * Stories for the `LoginForm` component.
 * Showcases the default email/password login experience used on auth pages.
 * Useful as a visual reference when customizing copy, layout, or adding providers.
 */

const meta: Meta<typeof LoginForm> = {
  title: "Auth/LoginForm",
  component: LoginForm,
  args: {
    onToggleMode: () => {
      // eslint-disable-next-line no-console
      console.log("Switch to signup");
    },
  },
};

export default meta;

type Story = StoryObj<typeof LoginForm>;

export const Default: Story = {};


