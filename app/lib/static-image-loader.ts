"use client";

import type { ImageLoaderProps } from "next/image";
import manifest from "./generated-image-manifest.json";
import config from "./image-config.json";

// Build-generated files retain next/image's responsive sizing without calling
// Vercel's metered image optimizer. The content hash makes each URL immutable.
export default function staticImageLoader({ src, width, quality }: ImageLoaderProps) {
  const base = (manifest as Record<string, string>)[src];
  if (!base || ![...config.imageSizes, ...config.deviceSizes].includes(width) || (quality && quality !== config.quality)) {
    throw new Error(`No prepared image variant for ${src} at width ${width}. Run npm run images:prepare.`);
  }
  return `${base}-${width}.webp`;
}
