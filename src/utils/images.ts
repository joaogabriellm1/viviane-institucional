import type { ImageMetadata } from "astro";

export const IMAGE_QUALITY = 95;

// Inclui a resolução original para telas de alta densidade, sem ampliar a fonte.
export function responsiveWidths(image: Pick<ImageMetadata, "width">) {
  const widths = [480, 800, 1200, 1600, 1920, 2400, 3200];
  return [...widths.filter((width) => width < image.width), image.width];
}
