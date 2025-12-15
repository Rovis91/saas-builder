import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import {
  SellerInfoSection,
  type SellerContact,
  type SellerInfoSectionProps,
} from "../../components/shared/seller-info-section";

type DemoEntity = {
  id: string;
  profile_name: string | null;
  profile_email: string | null;
  profile_phone: string | null;
};

type DemoContact = SellerContact;

const DEMO_CONTACTS: DemoContact[] = [
  {
    id: 1,
    firstName: "John",
    lastName: "Doe",
    email: "john@example.com",
    phone: "+33 6 12 34 56 78",
  },
  {
    id: 2,
    firstName: "Jane",
    lastName: "Smith",
    email: "jane@example.com",
    phone: "+33 6 98 76 54 32",
  },
];

const meta: Meta<typeof SellerInfoSection<DemoEntity, DemoContact>> = {
  title: "Shared/SellerInfoSection",
  component: SellerInfoSection,
  args: {
    profileFields: {
      nameKey: "profile_name",
      emailKey: "profile_email",
      phoneKey: "profile_phone",
    },
    allContacts: DEMO_CONTACTS,
  } satisfies Partial<SellerInfoSectionProps<DemoEntity, DemoContact>>,
};

export default meta;

type Story = StoryObj<typeof SellerInfoSection<DemoEntity, DemoContact>>;

export const Default: Story = {
  render: (args) => {
    const [entity, setEntity] = useState<DemoEntity>({
      id: "listing-1",
      profile_name: "Alice Vendor",
      profile_email: "alice.vendor@example.com",
      profile_phone: "+33 6 11 22 33 44",
    });
    const [linkedContact, setLinkedContact] = useState<DemoContact | null>(null);

    return (
      <div className="max-w-md space-y-4">
        <SellerInfoSection
          {...args}
          entity={entity}
          linkedContact={linkedContact}
          onFieldChange={(field, value) => {
            setEntity((prev) => ({
              ...prev,
              [field]: value,
            }));
          }}
          onContactChange={(action, contact) => {
            if (action === "link") {
              setLinkedContact(contact);
            } else {
              setLinkedContact(null);
            }
          }}
          onContactCreateOpen={() => {
            // eslint-disable-next-line no-alert
            alert("Open contact creation flow");
          }}
        />
      </div>
    );
  },
};


