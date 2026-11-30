import type { StarfieldBackdropConfig } from '@/data/starfieldBackdrop';

import { createFullscreenTriangle, createProgram } from './glProgram';
import { lensFocal } from './starfieldMotion';
import { starfieldFragmentShader, starfieldVertexShader } from './starfieldShader';

export interface StarfieldFrame {
  elapsedSec: number;
  /** Radians the camera has pitched; see cameraPitch. */
  cameraPitch: number;
  /** Brightness of the whole sky, 0 to 1; see skyBrightness. */
  dim: number;
}

export interface StarfieldRenderer {
  /** `pixelsPerCssPixel` is the canvas resolution relative to its CSS size, so the lens can tell how wide the screen really is. */
  resize: (width: number, height: number, pixelsPerCssPixel?: number) => void;
  render: (frame: StarfieldFrame) => void;
  dispose: () => void;
}

export function createStarfieldRenderer(
  canvas: HTMLCanvasElement,
  config: StarfieldBackdropConfig,
): StarfieldRenderer | null {
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
  });
  if (!gl) return null;

  const program = createProgram(gl, starfieldVertexShader, starfieldFragmentShader);
  if (!program) return null;

  gl.useProgram(program);

  const buffer = createFullscreenTriangle(gl, program);
  const uRes = gl.getUniformLocation(program, 'uRes');
  const uTime = gl.getUniformLocation(program, 'uTime');
  const uCameraPitch = gl.getUniformLocation(program, 'uCameraPitch');
  const uFocal = gl.getUniformLocation(program, 'uFocal');
  const uDim = gl.getUniformLocation(program, 'uDim');

  return {
    resize(width, height, pixelsPerCssPixel = 1) {
      gl.viewport(0, 0, width, height);
      gl.uniform2f(uRes, width, height);
      gl.uniform1f(uFocal, lensFocal(width, height, config.camera, pixelsPerCssPixel));
    },

    render({ elapsedSec, cameraPitch, dim }) {
      gl.uniform1f(uTime, elapsedSec);
      gl.uniform1f(uCameraPitch, cameraPitch);
      gl.uniform1f(uDim, dim);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },

    // The context itself is left alive: React strict mode remounts onto the same canvas, and a context
    // that was explicitly lost cannot be reacquired from it
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
