"use client";

import { ImageSlideshow } from "./ImageSlideshow";
import styles from "./Events.module.css";

export const Events = ({ title }: { title: string }) => {
  return (
    <ImageSlideshow
      title={title}
      endpoint="/api/images/listEvents"
      id="events"
      styles={styles}
    />
  );
};
