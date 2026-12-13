// Convex half-plane intersections form a Voronoi diagram inside the silhouette.
function clip(polygon, a, b, c) {
  const n = polygon.length;
  if (n === 0) return polygon;
  let allInside = true;
  for (let i = 0; i < n; i++) {
    const p = polygon[i];
    if (p[0] * a + p[1] * b - c > 0.00001) { allInside = false; break; }
  }
  if (allInside) return polygon;
  const output = [];
  for (let i = 0; i < n; i++) {
    const p = polygon[i], q = polygon[i + 1 === n ? 0 : i + 1];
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
const outlineCache = new Map();
function buildOutline(shape) {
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
export function outline(shape) {
  let cached = outlineCache.get(shape);
  if (!cached) {
    cached = buildOutline(shape);
    outlineCache.set(shape, cached);
  }
  return cached;
}
export function insideXY(px, py, polygon) {
  let result = false;
  const n = polygon.length;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const a = polygon[i], b = polygon[j];
    if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) result = !result;
  }
  return result;
}
export function inside(point, polygon) {
  return insideXY(point[0], point[1], polygon);
}
function centroid(polygon) {
  let x = 0, y = 0, area = 0;
  const n = polygon.length;
  for (let i = 0; i < n; i++) {
    const a = polygon[i], b = polygon[i + 1 === n ? 0 : i + 1];
    const cross = a[0] * b[1] - b[0] * a[1];
    x += (a[0] + b[0]) * cross;
    y += (a[1] + b[1]) * cross;
    area += cross;
  }
  return [x / (3 * area), y / (3 * area)];
}
function edgeDistanceXY(px, py, polygon) {
  if (!insideXY(px, py, polygon)) return 0;
  let minD2 = Infinity;
  const n = polygon.length;
  for (let i = 0; i < n; i++) {
    const a = polygon[i], b = polygon[i + 1 === n ? 0 : i + 1];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const lenSq = dx * dx + dy * dy;
    let t = lenSq ? ((px - a[0]) * dx + (py - a[1]) * dy) / lenSq : 0;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    const ex = px - a[0] - t * dx, ey = py - a[1] - t * dy;
    const d2 = ex * ex + ey * ey;
    if (d2 < minD2) minD2 = d2;
  }
  return Math.sqrt(minD2);
}
export function labelPosition(polygon) {
  const c = centroid(polygon);
  let px = c[0], py = c[1];
  let radius = edgeDistanceXY(px, py, polygon);
  // Coarse-to-fine pole search keeps four-character numbers clear of edges.
  for (let step = 24; step >= 0.375; step /= 2) {
    let improved = true;
    while (improved) {
      improved = false;
      for (let ix = -1; ix <= 1; ix++) {
        const cx = px + ix * step;
        for (let iy = -1; iy <= 1; iy++) {
          if (ix === 0 && iy === 0) continue;
          const cy = py + iy * step;
          const distance = edgeDistanceXY(cx, cy, polygon);
          if (distance > radius + 0.01) { px = cx; py = cy; radius = distance; improved = true; }
        }
      }
    }
  }
  return { x: px, y: py, radius };
}
function polyBBox(polygon) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < polygon.length; i++) {
    const x = polygon[i][0], y = polygon[i][1];
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return [minX, maxX, minY, maxY];
}
function maxRadiusSq(polygon, px, py) {
  let maxR2 = 0;
  for (let i = 0; i < polygon.length; i++) {
    const dx = polygon[i][0] - px, dy = polygon[i][1] - py;
    const d2 = dx * dx + dy * dy;
    if (d2 > maxR2) maxR2 = d2;
  }
  return maxR2;
}
export function makeCells(shape, random = Math.random) {
  const boundary = outline(shape);
  const [bMinX, bMaxX, bMinY, bMaxY] = polyBBox(boundary);
  const xs = new Float64Array(60);
  const ys = new Float64Array(60);
  let count = 0;
  // Farthest-point sampling avoids tiny cells before Lloyd relaxation.
  while (count < 60) {
    let bestX = 0, bestY = 0, hasBest = false, bestDistSq = -1;
    for (let i = 0; i < 180; i++) {
      const px = 18 + random() * 464, py = 18 + random() * 464;
      if (px < bMinX || px > bMaxX || py < bMinY || py > bMaxY) continue;
      if (!count && hasBest) continue;
      let minDistSq = 1;
      if (count) {
        minDistSq = Infinity;
        for (let k = 0; k < count; k++) {
          const dx = xs[k] - px, dy = ys[k] - py;
          const d2 = dx * dx + dy * dy;
          if (d2 < minDistSq) {
            minDistSq = d2;
            if (minDistSq <= bestDistSq) break;
          }
        }
        if (minDistSq <= bestDistSq) continue;
      }
      if (!insideXY(px, py, boundary)) continue;
      bestX = px; bestY = py; hasBest = true; bestDistSq = minDistSq;
    }
    if (hasBest) { xs[count] = bestX; ys[count] = bestY; count++; }
  }
  const n = count;
  const norms = new Float64Array(n);
  const nextX = new Float64Array(n);
  const nextY = new Float64Array(n);
  const d2Buf = new Float64Array(n);
  const computeCell = i => {
    const px = xs[i], py = ys[i], pNorm = norms[i];
    let polygon = boundary;
    let r2 = maxRadiusSq(polygon, px, py);
    // Pass 1: clip by close neighbors (< 110px) first without sorting to shrink the polygon from ~140 vertices to ~6 immediately.
    for (let j = 0; j < n; j++) {
      if (j === i) { d2Buf[j] = Infinity; continue; }
      const dx = xs[j] - px, dy = ys[j] - py;
      const d2 = dx * dx + dy * dy;
      d2Buf[j] = d2;
      if (d2 <= 12100 && d2 <= 4 * r2 + 0.01) {
        const next = clip(polygon, dx, dy, (norms[j] - pNorm) * 0.5);
        if (next !== polygon) {
          polygon = next;
          r2 = maxRadiusSq(polygon, px, py);
        }
      }
    }
    // Pass 2: verify any farther points that could still intersect the shrunk cell.
    const cutoff = 4 * r2 + 0.01;
    for (let j = 0; j < n; j++) {
      const d2 = d2Buf[j];
      if (d2 > 12100 && d2 <= cutoff) {
        const next = clip(polygon, xs[j] - px, ys[j] - py, (norms[j] - pNorm) * 0.5);
        if (next !== polygon) {
          polygon = next;
          r2 = maxRadiusSq(polygon, px, py);
          if (d2 > 4 * r2 + 0.01) continue;
        }
      }
    }
    return polygon;
  };
  for (let pass = 0; pass < 18; pass++) {
    for (let i = 0; i < n; i++) norms[i] = xs[i] * xs[i] + ys[i] * ys[i];
    for (let i = 0; i < n; i++) {
      const c = centroid(computeCell(i));
      nextX[i] = c[0];
      nextY[i] = c[1];
    }
    xs.set(nextX);
    ys.set(nextY);
  }
  for (let i = 0; i < n; i++) norms[i] = xs[i] * xs[i] + ys[i] * ys[i];
  const result = new Array(n);
  for (let i = 0; i < n; i++) {
    const polygon = computeCell(i);
    const pos = labelPosition(polygon);
    const parts = new Array(polygon.length);
    for (let k = 0; k < polygon.length; k++) parts[k] = `${polygon[k][0]},${polygon[k][1]}`;
    result[i] = { polygon, pointsStr: parts.join(' '), x: pos.x, y: pos.y, radius: pos.radius };
  }
  return result;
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
  const count = cells.length;
  const neighbors = Array.from({ length: count }, () => []);
  const edges = new Map();
  const boxes = new Array(count);
  for (let i = 0; i < count; i++) boxes[i] = polyBBox(cells[i].polygon);
  const epsSq = eps * eps;
  const minLenSq = minEdgeLength * minEdgeLength;
  for (let i = 0; i < count; i++) {
    const polyA = cells[i].polygon;
    const lenA = polyA.length;
    const boxA = boxes[i];
    for (let j = i + 1; j < count; j++) {
      const boxB = boxes[j];
      if (boxA[1] + eps < boxB[0] || boxB[1] + eps < boxA[0] || boxA[3] + eps < boxB[2] || boxB[3] + eps < boxA[2]) continue;
      const polyB = cells[j].polygon;
      const lenB = polyB.length;
      let shared = null;
      for (let a = 0; a < lenA && !shared; a++) {
        const a1 = polyA[a], a2 = polyA[a + 1 === lenA ? 0 : a + 1];
        const adx = a2[0] - a1[0], ady = a2[1] - a1[1];
        const lenSq = adx * adx + ady * ady;
        if (lenSq < minLenSq) continue;
        for (let b = 0; b < lenB; b++) {
          const b1 = polyB[b], b2 = polyB[b + 1 === lenB ? 0 : b + 1];
          const d11 = (a1[0] - b1[0]) ** 2 + (a1[1] - b1[1]) ** 2;
          const d22 = (a2[0] - b2[0]) ** 2 + (a2[1] - b2[1]) ** 2;
          const same = d11 < epsSq && d22 < epsSq;
          let reversed = false;
          if (!same) {
            const d12 = (a1[0] - b2[0]) ** 2 + (a1[1] - b2[1]) ** 2;
            const d21 = (a2[0] - b1[0]) ** 2 + (a2[1] - b1[1]) ** 2;
            reversed = d12 < epsSq && d21 < epsSq;
          }
          if (same || reversed) {
            shared = { p1: a1, p2: a2, mid: [(a1[0] + a2[0]) * 0.5, (a1[1] + a2[1]) * 0.5], len: Math.sqrt(lenSq) };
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
