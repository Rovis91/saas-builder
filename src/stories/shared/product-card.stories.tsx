import type { Meta, StoryObj } from "@storybook/react";
import { Home, MapPin } from "lucide-react";
import { ProductCard, type ProductCardData, type ProductCardProps } from "../../components/shared/product-card";

const SAMPLE_ITEM: ProductCardData = {
  id: "1",
  title: "Modern Loft in Paris",
  address: "Paris 11e",
  subtitle: "2 rooms · 45 m²",
  imageUrl: "https://images.pexels.com/photos/259580/pexels-photo-259580.jpeg",
  typeLabel: "Apartment",
  statusLabel: "Available",
  dpeLabel: "C",
  price: 450000,
  priceSuffix: "",
  isNew: false,
  isOffMarket: false,
  hasEventToday: false,
  features: [
    { id: "area", icon: Home, value: "45 m²", "data-cy": "area-detail" },
    { id: "location", icon: MapPin, value: "Paris 11e", "data-cy": "location-detail" },
  ],
  currentStatusId: "available",
};

const SAMPLE_STATUS_OPTIONS = [
  { id: "available", label: "Available" },
  { id: "pending", label: "Pending" },
  { id: "sold", label: "Sold" },
];

const meta: Meta<typeof ProductCard> = {
  title: "Shared/ProductCard",
  component: ProductCard,
  args: {
    item: SAMPLE_ITEM,
    statusOptions: SAMPLE_STATUS_OPTIONS,
  } satisfies Partial<ProductCardProps>,
};

export default meta;

type Story = StoryObj<typeof ProductCard>;

export const Default: Story = {};

export const Compact: Story = {
  args: {
    item: {
      ...SAMPLE_ITEM,
      features: [
        { id: "area", icon: Home, value: "45 m²", "data-cy": "area-detail" },
      ],
    },
  },
};

export const WithEvent: Story = {
  args: {
    item: {
      ...SAMPLE_ITEM,
      hasEventToday: true,
    },
  },
};

export const OffMarket: Story = {
  args: {
    item: {
      ...SAMPLE_ITEM,
      isOffMarket: true,
    },
  },
};

