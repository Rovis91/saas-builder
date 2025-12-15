import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import {
  Dropzone,
  DropzoneContent,
  DropzoneEmptyState,
  type DropzoneProps,
} from "../../components/shared/dropzone";

const meta: Meta<typeof Dropzone> = {
  title: "Shared/Dropzone",
  component: Dropzone,
  args: {
    maxFiles: 3,
    accept: { "image/*": [".png", ".jpg", ".jpeg", ".webp"] },
  } satisfies Partial<DropzoneProps>,
};

export default meta;

type Story = StoryObj<typeof Dropzone>;

export const Default: Story = {
  render: (args) => {
    const [files, setFiles] = useState<File[] | undefined>(undefined);

    return (
      <div className="max-w-md">
        <Dropzone
          {...args}
          src={files}
          onDrop={(accepted) => {
            setFiles(accepted);
          }}
        >
          <DropzoneEmptyState />
          <DropzoneContent />
        </Dropzone>
      </div>
    );
  },
};


