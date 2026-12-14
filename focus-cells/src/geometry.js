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
  if (shape === 'yoroisan') {
    return symmetricLoop([
      [[250, 44], [326, 44], [392, 66], [414, 134]],
      [[414, 134], [430, 176], [444, 198], [452, 232]],
      [[452, 232], [460, 272], [434, 300], [418, 326]],
      [[418, 326], [456, 364], [466, 428], [420, 464]],
      [[420, 464], [372, 476], [308, 476], [250, 476]]
    ], 14);
  }
  if (shape === 'chimera') {
    return symmetricLoop([
      [[250, 108], [278, 108], [304, 114], [320, 124]],
      [[320, 124], [344, 42], [418, 36], [410, 136]],
      [[410, 136], [472, 136], [488, 224], [436, 286]],
      [[436, 286], [466, 350], [444, 430], [378, 464]],
      [[378, 464], [334, 476], [292, 476], [250, 476]]
    ], 14);
  }
  if (shape === 'kabutomushi') {
    return symmetricLoop([
      [[250, 88], [268, 88], [280, 50], [314, 34]],
      [[314, 34], [358, 28], [362, 106], [338, 152]],
      [[338, 152], [428, 172], [474, 248], [462, 336]],
      [[462, 336], [450, 418], [386, 470], [312, 474]],
      [[312, 474], [284, 476], [266, 476], [250, 476]]
    ], 14);
  }
  if (shape === 'anoko') {
    return symmetricLoop([
      [[250, 132], [282, 132], [304, 138], [320, 148]],
      [[320, 148], [356, 48], [466, 44], [466, 158]],
      [[466, 158], [466, 212], [436, 246], [416, 258]],
      [[416, 258], [472, 306], [466, 408], [402, 456]],
      [[402, 456], [356, 476], [300, 476], [250, 476]]
    ], 14);
  }
  if (shape === 'goblin') {
    return symmetricLoop([
      [[250, 76], [318, 76], [374, 104], [396, 160]],
      [[396, 160], [456, 146], [488, 176], [476, 224]],
      [[476, 224], [464, 266], [424, 284], [408, 294]],
      [[408, 294], [438, 354], [426, 428], [366, 464]],
      [[366, 464], [326, 476], [286, 476], [250, 476]]
    ], 14);
  }
  if (shape === 'pajama') {
    return symmetricLoop([
      [[250, 66], [312, 66], [366, 84], [394, 128]],
      [[394, 128], [456, 128], [478, 198], [436, 252]],
      [[436, 252], [468, 302], [474, 386], [424, 440]],
      [[424, 440], [380, 474], [314, 476], [250, 476]]
    ], 16);
  }
  if (shape === 'hellokitty') {
    return closedCubicLoop([
      [[250, 118], [284, 118], [308, 122], [322, 128]],
      [[322, 128], [354, 54], [428, 48], [452, 86]],
      [[452, 86], [486, 112], [488, 174], [448, 212]],
      [[448, 212], [480, 262], [478, 356], [426, 420]],
      [[426, 420], [376, 468], [306, 472], [250, 472]],
      [[250, 472], [194, 472], [124, 468], [74, 420]],
      [[74, 420], [22, 356], [22, 248], [62, 192]],
      [[62, 192], [50, 116], [76, 52], [122, 58]],
      [[122, 58], [154, 62], [170, 98], [180, 128]],
      [[180, 128], [198, 120], [220, 118], [250, 118]]
    ], 14);
  }
  if (shape === 'mymelody') {
    return closedCubicLoop([
      [[246, 168], [268, 168], [282, 160], [294, 146]],
      [[294, 146], [314, 68], [402, 42], [452, 92]],
      [[452, 92], [488, 132], [472, 224], [426, 246]],
      [[426, 246], [468, 300], [466, 396], [408, 448]],
      [[408, 448], [360, 476], [300, 476], [250, 476]],
      [[250, 476], [196, 476], [134, 472], [88, 438]],
      [[88, 438], [34, 384], [38, 286], [88, 228]],
      [[88, 228], [78, 120], [92, 24], [154, 24]],
      [[154, 24], [212, 24], [222, 108], [222, 166]],
      [[222, 166], [230, 168], [238, 168], [246, 168]]
    ], 14);
  }
  if (shape === 'kuromi') {
    return symmetricLoop([
      [[250, 134], [280, 134], [304, 136], [320, 142]],
      [[320, 142], [356, 68], [408, 36], [448, 58]],
      [[448, 58], [482, 82], [468, 146], [436, 174]],
      [[436, 174], [466, 224], [480, 308], [438, 396]],
      [[438, 396], [402, 458], [332, 476], [250, 476]]
    ], 14);
  }
  if (shape === 'cinnamoroll') {
    return symmetricLoop([
      [[250, 128], [312, 128], [358, 152], [380, 198]],
      [[380, 198], [450, 196], [490, 244], [480, 314]],
      [[480, 314], [472, 376], [418, 408], [374, 388]],
      [[374, 388], [366, 444], [314, 472], [250, 472]]
    ], 16);
  }
  if (shape === 'pompompurin') {
    return closedCubicLoop([
      [[248, 42], [282, 42], [292, 62], [302, 76]],
      [[302, 76], [356, 76], [396, 106], [394, 146]],
      [[394, 146], [450, 186], [482, 260], [464, 336]],
      [[464, 336], [448, 408], [406, 456], [334, 470]],
      [[334, 470], [296, 476], [268, 476], [250, 476]],
      [[250, 476], [220, 476], [176, 472], [134, 456]],
      [[134, 456], [62, 422], [26, 338], [46, 250]],
      [[46, 250], [60, 194], [100, 154], [134, 134]],
      [[134, 134], [142, 86], [190, 68], [218, 72]],
      [[218, 72], [224, 52], [234, 42], [248, 42]]
    ], 14);
  }
  if (shape === 'pochacco') {
    return symmetricLoop([
      [[250, 56], [294, 58], [344, 84], [378, 138]],
      [[378, 138], [450, 150], [488, 224], [464, 294]],
      [[464, 294], [444, 344], [412, 348], [396, 344]],
      [[396, 344], [406, 412], [358, 468], [294, 474]],
      [[294, 474], [274, 476], [262, 476], [250, 476]]
    ], 14);
  }
  if (shape === 'pikachu') {
    return symmetricLoop([
      [[250, 146], [282, 146], [306, 150], [326, 158]],
      [[326, 158], [370, 80], [428, 26], [456, 42]],
      [[456, 42], [480, 58], [452, 152], [418, 214]],
      [[418, 214], [466, 266], [472, 366], [418, 430]],
      [[418, 430], [374, 472], [312, 476], [250, 476]]
    ], 14);
  }
  if (shape === 'eevee') {
    return symmetricLoop([
      [[250, 150], [278, 150], [298, 154], [314, 162]],
      [[314, 162], [352, 66], [424, 24], [454, 46]],
      [[454, 46], [480, 68], [448, 174], [408, 232]],
      [[408, 232], [468, 278], [474, 358], [430, 408]],
      [[430, 408], [402, 462], [332, 476], [250, 476]]
    ], 14);
  }
  if (shape === 'snorlax') {
    return symmetricLoop([
      [[250, 86], [282, 86], [306, 90], [324, 98]],
      [[324, 98], [354, 48], [404, 54], [394, 134]],
      [[394, 134], [442, 168], [476, 224], [468, 286]],
      [[468, 286], [486, 344], [458, 436], [386, 466]],
      [[386, 466], [340, 476], [292, 476], [250, 476]]
    ], 14);
  }
  if (shape === 'jigglypuff') {
    return closedCubicLoop([
      [[250, 62], [290, 56], [318, 82], [326, 112]],
      [[326, 112], [376, 58], [442, 68], [442, 164]],
      [[442, 164], [482, 228], [482, 344], [426, 418]],
      [[426, 418], [376, 470], [306, 476], [250, 476]],
      [[250, 476], [190, 476], [122, 468], [74, 418]],
      [[74, 418], [18, 344], [18, 228], [58, 164]],
      [[58, 164], [58, 68], [124, 58], [174, 112]],
      [[174, 112], [188, 72], [216, 68], [250, 62]]
    ], 14);
  }
  if (shape === 'gengar') {
    return symmetricLoop([
      [[250, 96], [274, 96], [292, 70], [312, 112]],
      [[312, 112], [362, 54], [424, 28], [444, 52]],
      [[444, 52], [462, 74], [444, 160], [428, 206]],
      [[428, 206], [480, 266], [478, 368], [426, 430]],
      [[426, 430], [380, 472], [314, 476], [250, 476]]
    ], 14);
  }
  if (shape === 'psyduck') {
    return symmetricLoop([
      [[250, 56], [282, 58], [308, 72], [326, 98]],
      [[326, 98], [392, 108], [432, 168], [418, 236]],
      [[418, 236], [468, 286], [474, 386], [420, 444]],
      [[420, 444], [376, 474], [312, 476], [250, 476]]
    ], 16);
  }
  if (shape === 'totoro') {
    return symmetricLoop([
      [[250, 128], [272, 128], [286, 124], [296, 116]],
      [[296, 116], [306, 44], [344, 22], [378, 36]],
      [[378, 36], [412, 52], [406, 124], [398, 168]],
      [[398, 168], [460, 228], [476, 340], [432, 424]],
      [[432, 424], [392, 472], [320, 476], [250, 476]]
    ], 14);
  }
  if (shape === 'calcifer') {
    return closedCubicLoop([
      [[254, 34], [306, 74], [322, 128], [336, 162]],
      [[336, 162], [374, 98], [426, 92], [430, 168]],
      [[430, 168], [472, 238], [472, 360], [414, 428]],
      [[414, 428], [368, 472], [306, 476], [250, 476]],
      [[250, 476], [190, 476], [124, 468], [80, 418]],
      [[80, 418], [26, 352], [34, 234], [84, 164]],
      [[84, 164], [98, 100], [148, 108], [176, 162]],
      [[176, 162], [192, 92], [218, 34], [254, 34]]
    ], 14);
  }
  if (shape === 'kirby') {
    return symmetricLoop([
      [[250, 62], [324, 62], [386, 102], [414, 168]],
      [[414, 168], [472, 162], [490, 228], [442, 278]],
      [[442, 278], [442, 348], [418, 404], [382, 426]],
      [[382, 426], [406, 466], [352, 480], [296, 466]],
      [[296, 466], [274, 456], [262, 454], [250, 454]]
    ], 14);
  }
  if (shape === 'noface') {
    return symmetricLoop([
      [[250, 34], [316, 34], [364, 78], [378, 152]],
      [[378, 152], [396, 240], [414, 336], [404, 416]],
      [[404, 416], [396, 462], [336, 476], [250, 476]]
    ], 18);
  }
  if (shape === 'snoopy') {
    return closedCubicLoop([
      [[232, 62], [316, 62], [356, 114], [366, 174]],
      [[366, 174], [434, 176], [484, 212], [478, 286]],
      [[478, 286], [472, 354], [414, 392], [344, 398]],
      [[344, 398], [322, 448], [264, 474], [198, 472]],
      [[198, 472], [118, 470], [56, 430], [54, 348]],
      [[54, 348], [52, 282], [74, 224], [98, 184]],
      [[98, 184], [116, 102], [168, 62], [232, 62]]
    ], 16);
  }
  if (shape === 'shirokuma') {
    return symmetricLoop([
      [[250, 86], [280, 86], [304, 92], [320, 102]],
      [[320, 102], [354, 42], [434, 62], [414, 152]],
      [[414, 152], [468, 212], [480, 326], [432, 412]],
      [[432, 412], [388, 470], [318, 476], [250, 476]]
    ], 16);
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
