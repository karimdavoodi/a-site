"use client";

import { ImageSlideshow } from "./ImageSlideshow";
import styles from "./Gallery.module.css";

export function Gallery() {
  return (
    <ImageSlideshow
      title="Gallery"
      endpoint="/api/images/listGallery"
      styles={styles}
    />
  );
}
