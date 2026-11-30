import { earthHorizonConfig } from './earthHorizon';

// The page sky is the hero's sky: same drift, same lens. Only the scroll sweep and the quality limits
// are specific to the page-wide backdrop.
const { camera, motion } = earthHorizonConfig;

export const starfieldBackdropConfig = {
  camera: {
    horizontalFovDeg: camera.horizontalFovDeg,
    /** On tall screens the lens narrows so the stars at the top and bottom edges are not stretched. */
    maxVerticalFovDeg: 90,
    /**
     * The narrowest screen the sky scales down to: a portrait tablet. A phone is narrower, which would pack
     * the same patch of sky into far fewer pixels and crowd the stars together, so below this width the
     * lens zooms in until the stars are as sparse per pixel as on the tablet. Tablets and desktops are
     * not affected.
     */
    tabletReference: { width: 768, height: 1024 },
  },
  motion: {
    starDrift: motion.starDrift,
    // Start with the gaze tilted above the planet; the former positive pitch pointed down.
    initialCameraPitch: -Math.abs(motion.initialStarRotation),
    /** Camera pitch from the upper sky toward the planet below, across the full page. */
    scrollSweep: Math.PI,
  },
  dim: {
    /** Keep the page-wide sky at full brightness from the top to the bottom. */
    floor: 1,
  },
  quality: {
    maxPixelRatio: 1.5,
    minRenderScale: 0.5,
    // About 25 fps. A display or power mode that caps the page at 30 fps (33 ms) is not a slow GPU
    slowFrameMs: 40,
    /** The sky only twinkles when nothing scrolls, so it is redrawn at this rate to save power. */
    idleFps: 10,
  },
};

export type StarfieldBackdropConfig = typeof starfieldBackdropConfig;
