import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import {
  MultiSelectSearchSelector,
  type MultiSelectSearchSelectorProps,
  type SelectableItem,
} from "../../components/shared/city-selector";

interface DemoCity extends SelectableItem {
  name: string;
  zipcode: string;
}

const ALL_CITIES: DemoCity[] = [
  { id: 1, name: "Paris", zipcode: "75001" },
  { id: 2, name: "Lyon", zipcode: "69001" },
  { id: 3, name: "Marseille", zipcode: "13001" },
  { id: 4, name: "Toulouse", zipcode: "31000" },
];

const meta: Meta<typeof MultiSelectSearchSelector<DemoCity>> = {
  title: "Shared/MultiSelectSearchSelector",
  component: MultiSelectSearchSelector,
  args: {
    maxItems: 3,
    minSearchLength: 0,
    labels: {
      addButton: "Add city",
      searchPlaceholder: "Search a city...",
      searchingText: "Searching...",
      noResultsText: "No cities found",
      usageText: (current, max) => `${current} / ${max} cities selected`,
      removeAriaLabel: (item) => `Remove ${item}`,
    },
    showUsageIndicator: true,
  } satisfies Partial<MultiSelectSearchSelectorProps<DemoCity>>,
};

export default meta;

type Story = StoryObj<typeof MultiSelectSearchSelector<DemoCity>>;

export const Default: Story = {
  render: (args) => {
    const [value, setValue] = useState<DemoCity[]>([ALL_CITIES[0]]);

    const searchService = async (query: string): Promise<DemoCity[]> => {
      const lower = query.toLowerCase();
      return ALL_CITIES.filter(
        (city) =>
          city.name.toLowerCase().includes(lower) ||
          city.zipcode.toLowerCase().includes(lower),
      );
    };

    return (
      <div className="max-w-md">
        <MultiSelectSearchSelector<DemoCity>
          {...args}
          value={value}
          onChange={setValue}
          searchService={searchService}
          getItemKey={(city) => String(city.id)}
          renderItemLabel={(city) => `${city.name} (${city.zipcode})`}
        />
      </div>
    );
  },
};


