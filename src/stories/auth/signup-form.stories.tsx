import type { Meta, StoryObj } from "@storybook/react";
import { SignupForm } from "../../components/auth/signup-form";

/**
 * Stories for the `SignupForm` component.
 * Demonstrates the default multi-step signup flow: credentials first, then plan selection.
 * Use as a baseline when adjusting required fields, plan options, or copywriting.
 */

const meta: Meta<typeof SignupForm> = {
  title: "Auth/SignupForm",
  component: SignupForm,
  args: {
    onToggleMode: () => {
      // eslint-disable-next-line no-console
      console.log("Switch to login");
    },
  },
};

export default meta;

type Story = StoryObj<typeof SignupForm>;

export const Default: Story = {};


