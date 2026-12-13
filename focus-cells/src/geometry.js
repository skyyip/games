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
export function outline(shape) {
  if (shape === 'rectangle') return [[12, 32], [488, 32], [488, 468], [12, 468]];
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
