export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
  date?: string;
  description?: string;
  /** Front-wall exhibition slot */
  wall: "left" | "back" | "right";
  /** 3D world position on the front exhibition wall */
  position: [number, number, number];
  /** Y-axis rotation in radians (0 = facing camera on front wall) */
  rotationY: number;
  /** Physical 3D artwork dimensions [width, height] in world units (exact image aspect ratio) */
  frameSize: [number, number];
  /** Whether the scrubbed camera tour focuses on this artwork */
  featured: boolean;
  /** Camera position & lookAt target when zoomed into this artwork */
  focusCamera: {
    pos: [number, number, number];
    lookAt: [number, number, number];
  };
}

/**
 * Single front-wall exhibition gallery for Chapter 03 — The Art of Her.
 * Ordered in camera tour sequence: Left -> Right -> Center Hero.
 * Each frameSize matches the exact natural aspect ratio of the photograph.
 */
export const EXHIBITION_GALLERY: GalleryItem[] = [
  // 1. LEFT PHOTOGRAPH (575 x 1024)
  {
    id: "exhibit-left-hero",
    src: "/images/exhibition/rudraa-left.jpg",
    alt: "Exhibition Plate I — Left Portrait",
    width: 575,
    height: 1024,
    caption: "Midnight Together",
    wall: "left",
    position: [-3.55, 2.65, -5.92],
    rotationY: 0,
    frameSize: [1.55, 2.76],
    featured: true,
    focusCamera: {
      pos: [-3.55, 2.65, -1.45],
      lookAt: [-3.55, 2.65, -5.92],
    },
  },

  // 2. RIGHT PHOTOGRAPH (576 x 1024)
  {
    id: "exhibit-right-hero",
    src: "/images/exhibition/rudraa-right.jpg",
    alt: "Exhibition Plate II — Right Portrait of Rudraa",
    width: 576,
    height: 1024,
    caption: "Radiant Smile",
    wall: "right",
    position: [3.55, 2.65, -5.92],
    rotationY: 0,
    frameSize: [1.55, 2.75],
    featured: true,
    focusCamera: {
      pos: [3.55, 2.65, -1.45],
      lookAt: [3.55, 2.65, -5.92],
    },
  },

  // 3. MAIN CENTER PHOTOGRAPH (Cute Little Rudraa, 670 x 1024)
  {
    id: "exhibit-back-hero",
    src: "/images/exhibition/rudraa-center.jpg",
    alt: "Exhibition Plate III — Center Hero Portrait of Little Rudraa",
    width: 670,
    height: 1024,
    caption: "Where It All Began",
    wall: "back",
    position: [0, 2.75, -5.92],
    rotationY: 0,
    frameSize: [2.1, 3.21],
    featured: true,
    focusCamera: {
      pos: [0, 2.75, -1.05],
      lookAt: [0, 2.75, -5.92],
    },
  },
];
