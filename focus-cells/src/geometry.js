// Convex half-plane intersections form a Voronoi diagram inside the silhouette.
function clip(polygon, a, b, c) {
  const output = [];
  for (let i = 0; i < polygon.length; i++) {
    const p = polygon[i], q = polygon[(i + 1) % polygon.length];
    const dp = p[0] * a + p[1] * b - c, dq = q[0] * a + q[1] * b - c;
    if (dp <= 0.00001) output.push(p);
    if ((dp < 0 && dq > 0) || (dp > 0 && dq < 0)) {
      const t = dp / (dp - dq);
      output.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
    }
  }
  return output;
}
function cubic(p0, p1, p2, p3, steps) {
  const pts = [];
  for (let i = 0; i < steps; i++) {
    const t = i / steps, mt = 1 - t;
    pts.push([
      mt ** 3 * p0[0] + 3 * mt ** 2 * t * p1[0] + 3 * mt * t ** 2 * p2[0] + t ** 3 * p3[0],
      mt ** 3 * p0[1] + 3 * mt ** 2 * t * p1[1] + 3 * mt * t ** 2 * p2[1] + t ** 3 * p3[1]
    ]);
  }
  return pts;
}
function symmetricLoop(rightHalfSegs, stepsPerSeg = 14) {
  const right = [];
  for (const [p0, p1, p2, p3] of rightHalfSegs) right.push(...cubic(p0, p1, p2, p3, stepsPerSeg));
  const left = [];
  for (let i = right.length - 1; i >= 1; i--) {
    const [x, y] = right[i];
    if (Math.abs(x - 250) < 0.01 && (i === right.length - 1 || i === 0)) continue;
    left.push([500 - x, y]);
  }
  return [...right, ...left];
}
function closedCubicLoop(segs, stepsPerSeg = 14) {
  const pts = [];
  for (const [p0, p1, p2, p3] of segs) pts.push(...cubic(p0, p1, p2, p3, stepsPerSeg));
  return pts;
}
function roundedPolygon(vertices, cornerRadius = 18, stepsPerCorner = 5) {
  const pts = [];
  const n = vertices.length;
  for (let i = 0; i < n; i++) {
    const prev = vertices[(i - 1 + n) % n];
    const curr = vertices[i];
    const next = vertices[(i + 1) % n];
    const d1 = Math.hypot(prev[0] - curr[0], prev[1] - curr[1]) || 1;
    const d2 = Math.hypot(next[0] - curr[0], next[1] - curr[1]) || 1;
    const r = Math.min(cornerRadius, d1 * 0.35, d2 * 0.35);
    const a = [curr[0] + (prev[0] - curr[0]) * (r / d1), curr[1] + (prev[1] - curr[1]) * (r / d1)];
    const b = [curr[0] + (next[0] - curr[0]) * (r / d2), curr[1] + (next[1] - curr[1]) * (r / d2)];
    for (let s = 0; s <= stepsPerCorner; s++) {
      const t = s / stepsPerCorner, mt = 1 - t;
      pts.push([
        mt * mt * a[0] + 2 * mt * t * curr[0] + t * t * b[0],
        mt * mt * a[1] + 2 * mt * t * curr[1] + t * t * b[1]
      ]);
    }
  }
  return pts;
}
export function outline(shape) {
  if (shape === 'hexagon') {
    const verts = Array.from({ length: 6 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 3;
      return [250 + 238 * Math.cos(a), 250 + 238 * Math.sin(a)];
    });
    return roundedPolygon(verts, 20, 5);
  }
  if (shape === 'octagram') {
    const verts = Array.from({ length: 16 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 8;
      const r = i % 2 === 0 ? 242 : 190;
      return [250 + r * Math.cos(a), 250 + r * Math.sin(a)];
    });
    return roundedPolygon(verts, 24, 5);
  }
  if (shape === 'butterfly') {
    return symmetricLoop([
      [[250, 96], [274, 96], [288, 108], [298, 128]],
      [[298, 128], [344, 56], [468, 48], [478, 148]],
      [[478, 148], [484, 210], [448, 256], [394, 266]],
      [[394, 266], [452, 286], [460, 368], [418, 424]],
      [[418, 424], [380, 470], [318, 462], [290, 428]],
      [[290, 428], [278, 456], [266, 468], [250, 468]]
    ], 14);
  }
  if (shape === 'brain') {
    return symmetricLoop([
      [[250, 74], [268, 46], [312, 38], [350, 56]],
      [[350, 56], [394, 54], [438, 86], [438, 134]],
      [[438, 134], [476, 154], [486, 218], [456, 256]],
      [[456, 256], [486, 294], [474, 362], [434, 386]],
      [[434, 386], [428, 444], [372, 472], [322, 458]],
      [[322, 458], [292, 466], [266, 456], [250, 434]]
    ], 14);
  }
  if (shape === 'chiikawa') {
    return symmetricLoop([
      [[250, 96], [286, 96], [312, 102], [332, 114]],
      [[332, 114], [356, 36], [442, 68], [412, 166]],
      [[412, 166], [468, 224], [482, 326], [434, 404]],
      [[434, 404], [392, 464], [322, 474], [250, 474]]
    ], 16);
  }
  if (shape === 'hachiware') {
    return symmetricLoop([
      [[250, 118], [284, 118], [306, 120], [326, 126]],
      [[326, 126], [358, 72], [396, 32], [418, 42]],
      [[418, 42], [444, 54], [442, 134], [434, 188]],
      [[434, 188], [476, 246], [482, 342], [434, 412]],
      [[434, 412], [392, 466], [320, 474], [250, 474]]
    ], 14);
  }
  if (shape === 'usagi') {
    return symmetricLoop([
      [[250, 184], [268, 184], [280, 178], [286, 164]],
      [[286, 164], [286, 78], [306, 18], [350, 18]],
      [[350, 18], [404, 18], [414, 104], [402, 200]],
      [[402, 200], [462, 246], [470, 346], [422, 416]],
      [[422, 416], [380, 468], [316, 476], [250, 476]]
    ], 14);
  }
  if (shape === 'rakko') {
    return symmetricLoop([
      [[250, 74], [312, 74], [372, 94], [408, 140]],
      [[408, 140], [468, 134], [488, 200], [446, 246]],
      [[446, 246], [482, 298], [474, 380], [422, 428]],
      [[422, 428], [378, 468], [318, 476], [250, 476]]
    ], 16);
  }
  if (shape === 'momonga') {
    return symmetricLoop([
      [[250, 94], [282, 94], [306, 100], [324, 110]],
      [[324, 110], [350, 42], [434, 62], [412, 156]],
      [[412, 156], [466, 198], [484, 266], [446, 314]],
      [[446, 314], [482, 366], [458, 444], [386, 466]],
      [[386, 466], [336, 476], [288, 476], [250, 476]]
    ], 14);
  }
  if (shape === 'kurimanju') {
    return symmetricLoop([
      [[250, 46], [292, 48], [354, 88], [398, 152]],
      [[398, 152], [446, 146], [458, 194], [432, 224]],
      [[432, 224], [478, 286], [484, 384], [430, 438]],
      [[430, 438], [386, 472], [318, 472], [250, 472]]
    ], 16);
  }
  if (shape === 'shisa') {
    return symmetricLoop([
      [[250, 84], [302, 84], [344, 100], [374, 128]],
      [[374, 128], [446, 106], [486, 174], [448, 232]],
      [[448, 232], [486, 268], [482, 336], [440, 366]],
      [[440, 366], [454, 422], [402, 466], [338, 470]],
      [[338, 470], [300, 476], [274, 476], [250, 476]]
    ], 14);
  }
  if (shape === 'furuhonya') {
    return symmetricLoop([
      [[250, 118], [278, 118], [300, 122], [318, 128]],
      [[318, 128], [344, 44], [442, 48], [434, 152]],
      [[434, 152], [430, 174], [414, 184], [418, 194]],
      [[418, 194], [472, 240], [478, 344], [428, 414]],
      [[428, 414], [386, 468], [318, 476], [250, 476]]
    ], 14);
  }
  if (shape === 'ningyo') {
    return symmetricLoop([
      [[250, 44], [324, 44], [388, 92], [382, 162]],
      [[382, 162], [378, 192], [364, 212], [358, 224]],
      [[358, 224], [402, 264], [398, 326], [362, 356]],
      [[362, 356], [426, 382], [454, 444], [402, 468]],
      [[402, 468], [354, 476], [298, 446], [250, 422]]
    ], 14);
  }
  if (shape === 'siren') {
    return symmetricLoop([
      [[250, 46], [308, 46], [344, 62], [368, 86]],
      [[368, 86], [434, 64], [486, 118], [468, 196]],
      [[468, 196], [456, 238], [418, 254], [392, 264]],
      [[392, 264], [424, 304], [422, 362], [394, 388]],
      [[394, 388], [462, 408], [472, 466], [404, 474]],
      [[404, 474], [352, 476], [298, 452], [250, 430]]
    ], 14);
  }
  if (shape === 'hitoha') {
    return closedCubicLoop([
      [[232, 146], [252, 50], [372, 26], [414, 88]],
      [[414, 88], [438, 134], [374, 174], [354, 176]],
      [[354, 176], [446, 214], [472, 324], [422, 412]],
      [[422, 412], [378, 472], [296, 476], [250, 476]],
      [[250, 476], [198, 476], [122, 470], [78, 410]],
      [[78, 410], [28, 326], [48, 206], [134, 162]],
      [[134, 162], [172, 144], [206, 144], [232, 146]]
    ], 14);
  }
  if (shape === 'futaba') {
    return symmetricLoop([
      [[250, 134], [270, 134], [296, 62], [362, 44]],
      [[362, 44], [424, 30], [456, 118], [404, 174]],
      [[404, 174], [464, 224], [476, 336], [424, 416]],
      [[424, 416], [378, 470], [316, 476], [250, 476]]
    ], 14);
  }
  if (shape === 'shimajiro') {
    return symmetricLoop([
      [[250, 30], [296, 38], [332, 86], [348, 140]],
      [[348, 140], [424, 126], [480, 178], [450, 246]],
      [[450, 246], [480, 296], [468, 386], [414, 434]],
      [[414, 434], [372, 472], [314, 476], [250, 476]]
    ], 14);
  }
  if (shape === 'heart') {
    const heart = Array.from({ length: 120 }, (_, i) => {
    const t = i / 120 * Math.PI * 2;
    return [250 + 14.5 * 16 * Math.sin(t) ** 3, 235 - 14.5 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))];
    });
    // Round the bottom cusp so the silhouette has no thin, unreadable tail.
    const first = heart.findIndex(point => point[1] > 430);
    const last = heart.findLastIndex(point => point[1] > 430);
    const a = heart[first - 1], b = heart[last + 1];
    const tip = Array.from({ length: 16 }, (_, i) => {
      const t = (i + 1) / 17;
      return [(1-t)**2*a[0] + 2*(1-t)*t*250 + t*t*b[0], (1-t)**2*a[1] + 2*(1-t)*t*470 + t*t*b[1]];
    });
    return [...heart.slice(0, first), ...tip, ...heart.slice(last + 1)];
  }
  return Array.from({ length: 120 }, (_, i) => [250 + 238 * Math.cos(i / 120 * Math.PI * 2), 250 + 238 * Math.sin(i / 120 * Math.PI * 2)]);
}
export function inside(point, polygon) {
  let result = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i], b = polygon[j];
    if ((a[1] > point[1]) !== (b[1] > point[1]) && point[0] < (b[0] - a[0]) * (point[1] - a[1]) / (b[1] - a[1]) + a[0]) result = !result;
  }
  return result;
}
function centroid(polygon) {
  let x = 0, y = 0, area = 0;
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i], b = polygon[(i + 1) % polygon.length];
    const cross = a[0] * b[1] - b[0] * a[1];
    x += (a[0] + b[0]) * cross;
    y += (a[1] + b[1]) * cross;
    area += cross;
  }
  return [x / (3 * area), y / (3 * area)];
}
function edgeDistance(point, polygon) {
  if (!inside(point, polygon)) return 0;
  return Math.min(...polygon.map((a, i) => {
    const b = polygon[(i + 1) % polygon.length];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((point[0] - a[0]) * dx + (point[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(point[0] - a[0] - t * dx, point[1] - a[1] - t * dy);
  }));
}
export function labelPosition(polygon) {
  let point = centroid(polygon), radius = edgeDistance(point, polygon);
  // Coarse-to-fine pole search keeps four-character numbers clear of edges.
  for (let step = 24; step >= 0.375; step /= 2) {
    let improved = true;
    while (improved) {
      improved = false;
      for (const dx of [-step, 0, step]) for (const dy of [-step, 0, step]) {
        const candidate = [point[0] + dx, point[1] + dy];
        const distance = edgeDistance(candidate, polygon);
        if (distance > radius + 0.01) { point = candidate; radius = distance; improved = true; }
      }
    }
  }
  return { x: point[0], y: point[1], radius };
}
export function makeCells(shape, random = Math.random) {
  const boundary = outline(shape);
  const points = [];
  // Farthest-point sampling avoids tiny cells before Lloyd relaxation.
  while (points.length < 60) {
    let best, distance = -1;
    for (let i = 0; i < 180; i++) {
      const p = [18 + random() * 464, 18 + random() * 464];
      if (!inside(p, boundary)) continue;
      const d = points.length ? Math.min(...points.map(q => Math.hypot(q[0] - p[0], q[1] - p[1]))) : 1;
      if (d > distance) { best = p; distance = d; }
    }
    if (best) points.push(best);
  }
  const diagram = () => points.map((p, i) => {
    let polygon = boundary;
    for (let j = 0; j < points.length; j++) {
      if (i === j) continue;
      const q = points[j];
      polygon = clip(polygon, q[0] - p[0], q[1] - p[1], (q[0] ** 2 + q[1] ** 2 - p[0] ** 2 - p[1] ** 2) / 2);
    }
    return polygon;
  });
  for (let pass = 0; pass < 18; pass++) {
    diagram().forEach((polygon, i) => { points[i] = centroid(polygon); });
  }
  return diagram().map(polygon => ({ polygon, ...labelPosition(polygon) }));
}
export function separatePair(values, cells) {
  const pair = values.map((n, i) => values.indexOf(n) !== i ? [values.indexOf(n), i] : null).find(Boolean);
  if (!pair) return;
  const [a, b] = pair;
  if (Math.hypot(cells[a].x - cells[b].x, cells[a].y - cells[b].y) >= 180) return;
  const destination = cells.findIndex((cell, i) => i !== a && i !== b && Math.hypot(cell.x - cells[a].x, cell.y - cells[a].y) >= 180);
  [values[b], values[destination]] = [values[destination], values[b]];
}
export function edgeKey(a, b) {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}
export function buildAdjacency(cells, { eps = 0.5, minEdgeLength = 6 } = {}) {
  const neighbors = Array.from({ length: cells.length }, () => []);
  const edges = new Map();
  for (let i = 0; i < cells.length; i++) {
    const polyA = cells[i].polygon;
    for (let j = i + 1; j < cells.length; j++) {
      const polyB = cells[j].polygon;
      let shared = null;
      for (let a = 0; a < polyA.length && !shared; a++) {
        const a1 = polyA[a], a2 = polyA[(a + 1) % polyA.length];
        const len = Math.hypot(a2[0] - a1[0], a2[1] - a1[1]);
        if (len < minEdgeLength) continue;
        for (let b = 0; b < polyB.length; b++) {
          const b1 = polyB[b], b2 = polyB[(b + 1) % polyB.length];
          const same = Math.hypot(a1[0] - b1[0], a1[1] - b1[1]) < eps && Math.hypot(a2[0] - b2[0], a2[1] - b2[1]) < eps;
          const reversed = Math.hypot(a1[0] - b2[0], a1[1] - b2[1]) < eps && Math.hypot(a2[0] - b1[0], a2[1] - b1[1]) < eps;
          if (same || reversed) {
            shared = { p1: a1, p2: a2, mid: [(a1[0] + a2[0]) / 2, (a1[1] + a2[1]) / 2], len };
            break;
          }
        }
      }
      if (shared) {
        neighbors[i].push(j);
        neighbors[j].push(i);
        edges.set(edgeKey(i, j), shared);
      }
    }
  }
  return { neighbors, edges };
}
