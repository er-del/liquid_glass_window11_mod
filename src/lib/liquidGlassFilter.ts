/**
 * Generates a deterministic 2D convex-bevel normal/displacement PNG data URL
 * for SVG <feDisplacementMap> so Liquid Glass edges physically refract & bend
 * underlying wallpaper geometry like curved optical glass.
 */
export function createGlassBevelDisplacementMap(
  width = 256,
  height = 256,
  bevelRatio = 0.14,
  cornerRadiusRatio = 0.14
): string {
  if (typeof document === 'undefined') {
    return '';
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(width, height);
  const data = img.data;

  const rx = width * cornerRadiusRatio;
  const ry = height * cornerRadiusRatio;
  const bevelPx = Math.min(width, height) * bevelRatio;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Signed distance from rounded rectangle perimeter (positive inside)
      const qx = Math.max(0, Math.abs(x - width * 0.5) - (width * 0.5 - rx));
      const qy = Math.max(0, Math.abs(y - height * 0.5) - (height * 0.5 - ry));
      const distToCorner = Math.hypot(qx, qy);

      let nx = 0;
      let ny = 0;
      let edgeDepth = 0;

      if (qx > 0 && qy > 0) {
        // Rounded corner region
        const d = Math.max(0, rx - distToCorner);
        if (d < bevelPx) {
          edgeDepth = 1 - d / bevelPx;
          const len = Math.max(0.0001, distToCorner);
          const signX = x < width * 0.5 ? -1 : 1;
          const signY = y < height * 0.5 ? -1 : 1;
          nx = (qx / len) * signX;
          ny = (qy / len) * signY;
        }
      } else {
        // Straight edge bevel region
        const distLeft = x;
        const distRight = width - 1 - x;
        const distTop = y;
        const distBottom = height - 1 - y;
        const minDist = Math.min(distLeft, distRight, distTop, distBottom);

        if (minDist < bevelPx) {
          edgeDepth = 1 - minDist / bevelPx;
          if (minDist === distLeft) nx = -1;
          else if (minDist === distRight) nx = 1;
          if (minDist === distTop) ny = -1;
          else if (minDist === distBottom) ny = 1;
        }
      }

      // Smooth convex meniscus curve (strongest near outer edge, easing smoothly to 0)
      const curve = edgeDepth > 0 ? Math.sin(edgeDepth * Math.PI * 0.5) * edgeDepth : 0;

      // Subtle interior liquid lensing ripple (gentle organic refraction across slab)
      const u = x / width - 0.5;
      const v = y / height - 0.5;
      const radial = Math.hypot(u, v);
      const lensX = -u * Math.exp(-radial * 2.4) * 0.16;
      const lensY = -v * Math.exp(-radial * 2.4) * 0.16;

      const dispX = Math.max(-1, Math.min(1, -nx * curve + lensX));
      const dispY = Math.max(-1, Math.min(1, -ny * curve + lensY));

      const idx = (y * width + x) * 4;
      data[idx] = Math.round(128 + dispX * 127);     // R = X displacement
      data[idx + 1] = Math.round(128 + dispY * 127); // G = Y displacement
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/png');
}
