import type { Meta, StoryObj } from "@storybook/react";
import PublicNavbar, { type PublicNavbarProps } from "../../components/shared/public-navbar";

const meta: Meta<typeof PublicNavbar> = {
  title: "Shared/PublicNavbar",
  component: PublicNavbar,
  args: {
    brandName: "Your SaaS",
    logo: <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-lg">S</span>,
    primaryActionLabel: "Sign in",
    showThemeToggle: true,
  } satisfies Partial<PublicNavbarProps>,
};

export default meta;

type Story = StoryObj<typeof PublicNavbar>;

export const Default: Story = {
  args: {
    onLogoClick: () => {
      // eslint-disable-next-line no-console
      console.log("Logo clicked");
    },
    onPrimaryActionClick: () => {
      // eslint-disable-next-line no-console
      console.log("Primary action clicked");
    },
  },
  render: (args) => (
    <div className="h-24">
      <PublicNavbar {...args} />
    </div>
  ),
};


