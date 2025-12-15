import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import {
  ImageGallery,
  type ImageGalleryProps,
} from "../../components/shared/image-gallery";

const DEMO_IMAGES = [
  "https://images.pexels.com/photos/2387862/pexels-photo-2387862.jpeg",
  "https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg",
  "https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=800",
];

const meta: Meta<typeof ImageGallery> = {
  title: "Shared/ImageGallery",
  component: ImageGallery,
  args: {
    title: "Gallery image",
    aspectRatio: "video",
    showThumbnails: true,
    disableUpload: false,
    disableDelete: false,
  } satisfies Partial<ImageGalleryProps>,
};

export default meta;

type Story = StoryObj<typeof ImageGallery>;

export const Default: Story = {
  render: (args) => {
    const [images, setImages] = useState<string[]>(DEMO_IMAGES);
    const [isUploading, setIsUploading] = useState(false);

    const handleUpload = async (files: File[]) => {
      if (!files.length) return;
      setIsUploading(true);
      try {
        // Simulate async upload and map files to preview URLs
        const newUrls = files.map((file) => URL.createObjectURL(file));
        await new Promise((resolve) => setTimeout(resolve, 500));
        setImages((prev) => [...prev, ...newUrls]);
      } finally {
        setIsUploading(false);
      }
    };

    return (
      <div className="max-w-xl">
        <ImageGallery
          {...args}
          images={images}
          isUploading={isUploading}
          onUpload={handleUpload}
          onDelete={(imageUrl) => {
            setImages((prev) => prev.filter((img) => img !== imageUrl));
          }}
        />
      </div>
    );
  },
};

