/** Smooth path through the points using Catmull-Rom converted to cubic Béziers. */
export const smoothPath = (points: [number, number][]) =>
  points.reduce((path, [x, y], i, all) => {
    if (i === 0) return `M${x},${y}`;
    const [x0, y0] = all[i - 2] ?? all[i - 1];
    const [x1, y1] = all[i - 1];
    const [x3, y3] = all[i + 1] ?? [x, y];
    const c1 = [x1 + (x - x0) / 6, y1 + (y - y0) / 6];
    const c2 = [x - (x3 - x1) / 6, y - (y3 - y1) / 6];
    return `${path} C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${x},${y}`;
  }, '');
