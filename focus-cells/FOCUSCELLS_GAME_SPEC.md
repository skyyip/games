# FocusCells — Complete Game Design & Technical Porting Specification

> **Document Purpose**: Engine-agnostic, implementation-ready Game Design Document (GDD) and Technical Specification for porting and rebuilding **FocusCells** on another game platform (Unity, Godot, Unreal, Native iOS/Android, HTML5/Mini-Game, or Desktop). Every game mode, mathematical generator, scoring formula, multiplayer tactic, economy rule, shape system, visual token, and anti-cheat invariant is specified verbatim.

---

## 1. Executive Overview & Core Identity

**FocusCells** is a fast-paced cognitive arcade puzzle game built around an organic **60-cell irregular Voronoi mosaic** clipped inside recognizable silhouettes. Unlike rigid square grids, Voronoi polygons create varied cell sizes, natural curvature, and irregular 4-to-7-neighbor adjacency graphs—turning visual scanning, mental arithmetic, spatial deduction, memory, and 1v1 territory battles into tactile, high-replayability challenges.

### Core Design Pillars
1. **Tactile Paper-Arcade Aesthetic**: Warm paper canvas (`#f5efe1` / `#fffdf8`) paired with bold, vibrant candy pigments, 3D tactile arcade tabs, crisp typography, and WCAG AA contrast throughout.
2. **Deterministic Seeded Generation**: Every board, daily challenge, and 1v1 duel room is reproducibly generated from a string seed via a lightweight PRNG (`FNV-1a` + `Mulberry32`), enabling identical cross-platform boards, fair global daily challenges, and low-bandwidth multiplayer sync.
3. **Zero-Friction Core Loop**: Select a silhouette → pick one of **14 solo modes** or **1v1 Turf Duel** → 3-second countdown → high-tempo play with marimba audio feedback and floating callouts → instant Focus Score, World Leaderboard rank, Focus Coins, Daily Quests, and shareable mosaic artwork.
4. **Color-Vision Accessibility**: Every color-coded mode (`Chroma Filter`, `Chroma Cluster`, `1v1 Turf Duel`) pairs distinct hues with non-color geometric markers (`● ▲ ◆ ■ ★`) or hatch patterns.

---

## 2. Board Geometry & Shape System (18 Shapes)

Every board consists of exactly **60 convex polygonal cells** laid out inside a **`500 × 500`** virtual coordinate space.

### 2.1 Shape Roster (2 Series Only)

The board silhouette catalog consists of **2 series (18 shapes total)**: **Geometric Shapes** (free) and **Animal Geometric Shapes** (unlockable with Focus Coins).

#### Series A: Geometric Shapes (`geometry`) — Free & Unlocked by Default (6 Shapes)
| Shape ID | Display Name | Default Status | Notes |
| :--- | :--- | :--- | :--- |
| `circle` | Circle | Unlocked (Free) | Classic 120-vertex circle (`cx=250, cy=250, r=238`). |
| `heart` | Heart | Unlocked (Free) | Parametric cardioid-style heart with rounded quadratic bottom tip (`y ≤ 470`) to prevent thin unreadable cells. |
| `hexagon` | Hexagon Honeycomb | Unlocked (Free) | Regular 6-gon (`r=238`, top vertex `-90°`) with `20px` rounded corners. |
| `octagram` | Eight-Pointed Star | Unlocked (Free) | 16-vertex alternating radii (`r_outer=242, r_inner=190`) with `24px` rounded corners. |
| `brain` | Brain | Unlocked (Free) | Symmetric multi-lobed organic silhouette (`symmetricLoop` cubic Béziers). |
| `butterfly` | Butterfly | **Unlocked (Default Selected)** | Symmetric twin-wing silhouette (`symmetricLoop` cubic Béziers). Default shape on first launch and after logout. |

#### Series B: Animal Geometric Shapes (`animal_geo`) — Unlockable via Focus Coins (12 Shapes)
All 12 Animal Geometric shapes are **locked by default** and require **500 Focus Coins each** to unlock (total **6,000 Focus Coins** to collect the entire series). Unlocks are bound to the player's account profile.

| # | Shape ID | Display Name | Unlock Cost | Geometric Silhouette Construction Guidance (`500 × 500` canvas) |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `cat` | Cat | 500 Coins | Faceted symmetric feline head with two crisp triangular pointed ears, wide rounded-polygonal cheeks, and broad chin. |
| 2 | `dog` | Dog | 500 Coins | Symmetric geometric canine silhouette with soft-angled floppy side ears, broad forehead, and gentle trapezoidal snout base. |
| 3 | `hamster` | Hamster | 500 Coins | Chubby wide-cheeked octagonal/polygonal silhouette with two small high rounded-geometric ears. |
| 4 | `pig` | Pig | 500 Coins | Broad circular-polygonal head with angled triangular side-top ears and wide lower cheek silhouette. |
| 5 | `panda` | Panda | 500 Coins | Wide low-poly rounded head topped with two prominent geometric round/hexagonal top ears. |
| 6 | `tiger` | Tiger | 500 Coins | Angular feline crown with compact side ears and distinct geometric cheek-tuft flares on left and right edges. |
| 7 | `lion` | Lion | 500 Coins | Bold geometric starburst/faceted mane outline (10–12 gentle outer crests, inner radius `≥ 190px`) framing a thick interior. |
| 8 | `elephant` | Elephant | 500 Coins | Wide symmetric flared geometric ears spanning `x ≈ 24..476`, domed crown, and a thick curved/angled lower trunk stub (keep trunk width `≥ 75px` so cells stay readable). |
| 9 | `dolphin` | Dolphin | 500 Coins | Dynamic diagonal or arched sleek geometric body with broad dorsal fin and thick fluked tail (avoid necks narrower than `65px`). |
| 10 | `manta_ray` | Manta Ray | 500 Coins | Iconic diamond/chevron geometric wingspan (`x ≈ 22..478`) with subtle cephalic front lobes and a short thick geometric tail base (omit needle-thin whip tail so no cell pinches). |
| 11 | `rabbit` | Rabbit | 500 Coins | Plump geometric head/body base topped by two tall, thick, slightly splayed polygonal ears (keep each ear width `≥ 75px` to fit clean Voronoi cells). |
| 12 | `bat` | Bat | 500 Coins | Symmetric geometric spread-wing silhouette with two pointed top ears and scalloped lower wing arcs (keep wing membrane thickness `≥ 90px` throughout). |

> **Geometry Quality Invariant (Mandatory for All 18 Shapes)**:
> Every shape outline must produce 60 cells after Voronoi generation that satisfy:
> 1. All 60 cell polygons have `≥ 3` vertices and finite coordinates.
> 2. Every cell's label anchor `(x, y)` lies strictly inside its polygon (`inside([x, y], polygon) == true`).
> 3. Every cell's inscribed radius satisfies `cell.radius >= 0.78 * meanRadius` (ensuring 3–4 character numbers like `−999` remain readable without clipping).
> 4. The shared-edge adjacency graph (`minEdgeLength = 6px`) forms a **single connected component** covering all 60 cells (required by `Voronoi Snake`, `Peak Climber`, `Sonar Hunt`, `Chroma Cluster`, `Sum Link`, and `Contagion`).

---

### 2.2 Exact Geometric Silhouette Definitions (`500 × 500` Space)

Helper primitives:
- **`roundedPolygon(vertices, cornerRadius, stepsPerCorner)`**: Replaces each corner with a quadratic Bézier arc trimmed by `r = min(cornerRadius, 0.35 * d_prev, 0.35 * d_next)`.
- **`symmetricLoop(rightHalfCubics, stepsPerSeg)`**: Samples cubic Bézier segments along the right half (`x ≥ 250`) and mirrors them across `x = 250` (`[500 - x, y]`) in reverse order to form a closed CCW/CW loop.

Reference definitions for the 6 Geometric Shapes:
- **`circle`**: 120 points `[250 + 238 cos(θ), 250 + 238 sin(θ)]`.
- **`heart`**: 120 points `x = 250 + 14.5 * 16 sin³(t)`, `y = 235 - 14.5 * (13 cos t - 5 cos 2t - 2 cos 3t - cos 4t)`, with vertices where `y > 430` replaced by a 16-step quadratic Bézier curve through control point `(250, 470)`.
- **`hexagon`**: Regular 6-gon (`r = 238`, angle `-π/2 + i·π/3`), `roundedPolygon(verts, 20, 5)`.
- **`octagram`**: 16 vertices alternating `r = 242` (even `i`) and `r = 190` (odd `i`), angle `-π/2 + i·π/8`, `roundedPolygon(verts, 24, 5)`.
- **`butterfly`**: `symmetricLoop` (14 steps/seg):
  - `[[250,96],[274,96],[288,108],[298,128]]`
  - `[[298,128],[344,56],[468,48],[478,148]]`
  - `[[478,148],[484,210],[448,256],[394,266]]`
  - `[[394,266],[452,286],[460,368],[418,424]]`
  - `[[418,424],[380,470],[318,462],[290,428]]`
  - `[[290,428],[278,456],[266,468],[250,468]]`
- **`brain`**: `symmetricLoop` (14 steps/seg):
  - `[[250,74],[268,46],[312,38],[350,56]]`
  - `[[350,56],[394,54],[438,86],[438,134]]`
  - `[[438,134],[476,154],[486,218],[456,256]]`
  - `[[456,256],[486,294],[474,362],[434,386]]`
  - `[[434,386],[428,444],[372,472],[322,458]]`
  - `[[322,458],[292,466],[266,456],[250,434]]`

---

### 2.3 Voronoi Tessellation, Adjacency Graph & Seeded PRNG

#### Deterministic PRNG (`seededRandom(seed)`)
```text
state = 2166136261  (32-bit unsigned)
for each UTF-16 code unit c in String(seed):
    state = imul(state ^ c, 16777619)   // FNV-1a hash

nextFloat():
    state = (state + 0x6D2B79F5) | 0    // Mulberry32
    t = imul(state ^ (state >>> 15), state | 1)
    t ^= t + imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
```
Board cells for shape `S` are deterministically seeded with `seededRandom("focuscells-v1-" + S)` and cached per shape.

#### 60-Cell Voronoi Pipeline (`makeCells(shape, random)`)
1. **Farthest-Point Initialization**: Iteratively place 60 seed sites inside `outline(shape)`. For each site, sample `180` uniform random points in `[18, 482] × [18, 482]`, reject points outside the outline's bounding box or outside `insideXY(px, py, boundary)`, and pick the point maximizing minimum squared distance to all previously placed sites.
2. **Half-Plane Voronoi Clipping (`computeCell(i)`)**: Start with `polygon = boundary`. For each other site `j ≠ i`, clip `polygon` against the perpendicular bisector half-plane:
   `(x_j - x_i)·x + (y_j - y_i)·y ≤ (|p_j|² - |p_i|²) / 2`
   (Optimization: clip close neighbors `d² ≤ 12100` first, then skip any site where `d² > 4 * maxVertexRadius² + 0.01`).
3. **Lloyd Relaxation (`18` Passes)**: For 18 iterations, compute each cell's area-weighted polygon centroid and move site `i` to its centroid.
4. **Pole-of-Inaccessibility Label Placement (`labelPosition(polygon)`)**: Starting from the cell centroid, run coarse-to-fine 8-direction grid hill-climbing (`step = 24, 12, 6, 3, 1.5, 0.75, 0.375`) maximizing minimum Euclidean distance to all polygon edges. Store `{ polygon, x, y, radius }`.
5. **Adjacency Graph (`buildAdjacency(cells, eps=0.5, minEdgeLength=6)`)**: Two cells `i < j` are neighbors if their bounding boxes overlap within `eps` and they share an edge segment of length `≥ 6px` whose endpoints match (same or reversed orientation) within `eps = 0.5px`. Store `neighbors[0..59]` and `edges` map (`{ p1, p2, mid, len }`).
6. **Center Ordering (`centerOrder(shape)`)**: Sort cell indices `0..59` ascending by Euclidean distance from each cell's `(x, y)` to the mean center of all 60 cells.

---

## 3. Complete Mode Catalog & Exact Rules

FocusCells contains **14 solo modes** organized into **3 Lobby Tabs** plus **1 real-time multiplayer mode (1v1 Turf Duel)** in Tab 3.

### Lobby Tab & Leaderboard Order
The World Leaderboard follows the exact order of `MODES` across all 3 tabs:
1. **Tab 1 — Classic Core (`classic`)**: `order`, `chroma_single`, `chroma_cycle`
2. **Tab 2 — Brain Lab (`lab`)**:
   - *High-Pressure Speed*: `blitz`, `fuse`
   - *Path Maze*: `snake`, `snake_hard`
   - *Memory & Insight*: `memory_fog`, `anomaly`
   - *Spatial Reasoning & Strategy*: `sonar`, `cluster`, `sumlink`, `contagion`
3. **Tab 3 — Daily & Arcade (`arcade`)**: `duel` *(1v1 Live Multiplayer, non-leaderboard)*, `peak` *(Daily Global Seed + Free Practice)*

---

### Tab 1: Classic Core

#### 1. Sequential 1–60 (`order`)
- **Board Generation**: Permute integers `1..60` uniformly across the 60 cells.
- **Rules**: Tap numbers in ascending order `1 → 2 → … → 60`.
- **Feedback**: Correct taps paint the cell using `PALETTE[(value - 1) % 6]` and increment combo (`combo ≥ 8` activates golden fever aura on the board).
- **Penalty**: Wrong tap adds **`+2.0s`** (`2000ms`), increments `mistakes`, resets `combo = 0`. Already-completed cells are ignored.
- **Win Condition**: Tapping `60`.
- **Ranking**: Ascending total time `round((rawMs + penaltyMs) / 10)` centiseconds.

#### 2. Chroma Filter — Single Color (`chroma_single`)
- **Board Generation**: Partition all 60 cells into **3 candy colors × numbers `1..20`** (`blue` `●`, `pink` `▲`, `yellow` `◆`), shuffled across the board. Randomly choose one `targetColor` for the entire run.
- **Rules**: Tap `1 → 20` **only** in the chosen `targetColor`, ignoring all 40 decoy cells of the other two colors.
- **Visuals**: All 60 cells start pre-tinted in their color with a non-color geometric CVD symbol (`●`, `▲`, `◆`). Clearing a target cell bleaches it to warm cream (`#fffef9`) and stamps a golden 5-point star.
- **Penalty**: Wrong number or wrong color adds **`+2.0s`** (`2000ms`), `mistakes++`, `combo = 0`.
- **Win Condition**: Clearing `20` of `targetColor` (20 hits total).
- **Ranking**: Ascending total time `round((rawMs + penaltyMs) / 10)`.

#### 3. Chroma Filter — 3-Color Cycle (`chroma_cycle`)
- **Board Generation**: Same 60-cell partition (`blue`, `pink`, `yellow` × `1..20`).
- **Rules**: Tap `1 → 20` while cycling target color strictly every step:
  `expectedColor(next) = ['blue', 'pink', 'yellow'][(next - 1) % 3]`
  (i.e. **Blue 1 → Pink 2 → Yellow 3 → Blue 4 → … → Pink 20**).
- **Penalty**: Wrong number or wrong color adds **`+2.0s`** (`2000ms`), `mistakes++`, `combo = 0`.
- **Win Condition**: Clearing Pink `20` (20 hits total).
- **Ranking**: Ascending total time `round((rawMs + penaltyMs) / 10)`.

---

### Tab 2: Brain Lab

#### 4. 60s Focus Blitz (`blitz`) — *High-Pressure Speed*
- **Board Generation (`makeBlitzValues`)**: 60 distinct non-zero integers in `[-999, 999]`, seeded for rich micro-task variety:
  - 5 in `[805, 998]`, 5 in `[-998, -505]`, 6 in `[-95, 95]`, 6 multiples of 5 in `[-995, 995]`, 14 in `[-499, -11]`, remainder filled randomly in `[-999, 999] \ {0}`.
- **Timer**: Starts at **`60,000ms`** countdown: `remainingTime = max(0, 60000 + bonusMs - elapsedMs - penaltyMs)`.
- **Micro-Task Directives (`pickBlitzTask`)**: Evaluates all unclaimed cells and randomly picks a solvable directive (avoiding repeating `lastType`):
  - Single-target (`count = 1`): `Largest number`, `Smallest number`, `Largest |x|`, `Closest to 0`, `Smallest even`, `Largest even`, `Smallest odd`, `Largest odd`, `Ends with digit d` (`count = 1` or `2`).
  - Multi-target (`count = 2` or `3`): `Any 2–3 negative numbers`, `Any 2–3 positive numbers`, `2 numbers > T` (`T ∈ {800, 700, 600, 500}`), `2 numbers < -T` (`T ∈ {500, 400, 300}`), `2 multiples of 5`, `2 two-digit numbers (10 ≤ |x| ≤ 99)`, `2 numbers in [-200, 200]`.
  - Cleanup: When `≤ 2` unclaimed cells remain, directive becomes `Clear final N cells` (`match = always true`).
- **Scoring & Combos**:
  - Multiplier: `combo ≥ 10 → 5× (FEVER)`, `combo ≥ 6 → 3×`, `combo ≥ 3 → 2×`, else `1×`.
  - Points per hit: `100 × multiplier`.
  - **Every 5 consecutive hits (`combo % 5 === 0`)**: **`+1.5s`** (`+1500ms`) time bonus.
  - **Full 60-cell board clear**: **`+10.0s`** (`+10000ms`) time bonus + **`+1,000` points**, board immediately refreshes with 60 new numbers!
- **Penalty**: Wrong tap deducts **`−3.0s`** (`penaltyMs += 3000`), resets `combo = 0`, `mistakes++`.
- **End Condition**: Countdown reaches `0`.
- **Ranking**: Higher `blitzPoints` ranks higher → `totalCs = 1,000,000 - blitzPoints`.

#### 5. Fuse Triage (`fuse`) — *High-Pressure Speed*
- **Board Generation (`makeFuseValues`)**: 60 distinct non-zero 3-digit-range integers (`28` negative in `[-999, -1]` + `32` positive in `[1, 999]`).
- **Lives**: **3 Hearts** (`FUSE_LIVES = 3`). Endless survival until 0 hearts.
- **Fuse Spawning & Burn Timers**:
  - Starts with **3 ignited fuses** staggered by `+0ms, +800ms, +1600ms`, preferring non-adjacent cells.
  - Target simultaneous fuses scales with total defusals: `defused < 14 → 3`, `14..27 → 4`, `28..44 → 5`, `≥ 45 → 6`.
  - Fuse burn duration scales down smoothly: `max(6800ms, 10500ms - floor(defused / 6) * 180ms)`.
  - Spawn interval scales down: `max(650ms, 1550ms - defused * 15ms)`. Minimum 2 lit fuses maintained at all times.
  - Visuals: Each burning cell displays a shrinking SVG perimeter ring; turns urgent flashing red when `remaining ≤ 2500ms`.
- **Defusal Rule & Rule Flip**:
  - Initially `fuseRule = 'min'`: player must tap the **smallest-valued** burning fuse cell (remember negative ordering: `-800 < -20 < 50`).
  - **Every 10 defusals (`defused % 10 === 0`)**: `fuseRule` flips between **`min` (Defuse Smallest ▼)** and **`max` (Defuse Largest ▲)**, and all currently burning fuses receive a **`+2.2s`** (`2200ms`) grace buffer!
  - Defused cells paint in candy pigment and enter a **`5.0s`** (`5000ms`) cooldown, after which they clear and receive a fresh unique number from `[-999, 999] \ {0}`.
- **Scoring**:
  - Multiplier: `combo ≥ 15 → 4×`, `combo ≥ 10 → 3×`, `combo ≥ 5 → 2×`, else `1×`.
  - Points per defusal: `100 × multiplier` + **`+50` Clutch Bonus** if `remaining ≤ 1500ms`. Capped at `1,000,000`.
- **Mistakes & Burnout**:
  - Tapping a non-burning cell is ignored.
  - Tapping the wrong burning fuse OR letting a fuse reach `0ms` costs **1 Heart**, increments `mistakes`, and resets `combo = 0`.
- **Ranking**: Higher `fuseScore` ranks higher → `totalCs = 1,000,000 - fuseScore`.

#### 6. Voronoi Snake — Standard (`snake`) — *Path Maze*
- **Board Generation (`makeSnakeBoard`)**:
  - Uses DFS with coiling heuristic (`score = freeDeg - touchPath * 1.8`) to carve a 30-cell simple path `solution[0..29]` labeled `1..30`.
  - Carves **≥ 2 explicit 3-way junctions** along the solution, each pairing a **6–8 step deep dead-end trap** + a 1–2 step sibling decoy.
  - Carves **2 decoy start `'1'` branches** (3–4 steps long) completely disconnected from reaching 30 (total **3 candidate `'1'` cells** on the board; only 1 wins).
  - Adds up to 10 total short decoy lures, then fills remaining cells with close-range distractors (`±3`, never `1`, never bridging a trap tip to a valid continuation).
  - Verifies via DFS that `solution[0]` reaches `30` and neither fake `'1'` can reach `30`.
- **Rules**:
  - Tap any `'1'` to begin, then tap **shared-edge Voronoi neighbors** sequentially `2 → 3 → … → 30`.
  - A smooth glowing rainbow ribbon connects the active path.
  - **Backtracking / Rewind**: Tapping the head cell pops 1 step; tapping any earlier path cell rewinds back to that cell; keyboard `Z` / `Backspace` or the HUD Undo button steps back 1 cell. Each rewound step costs **`+2.0s`** penalty and `mistakes += steps`, `combo = 0`.
- **Penalty**: Wrong number or non-adjacent cell adds **`+2.0s`** (`2000ms`).
- **Win Condition**: Reaching `30` (`path.length === 30`).
- **Ranking**: Ascending total time `round((rawMs + penaltyMs) / 10)`.

#### 7. Voronoi Snake — Torment (`snake_hard`) — *Path Maze*
- **Rules**: Identical maze generator and backtracking rules as `snake`, plus a **2-Ring Dynamic Lantern Fog**:
  - Before starting (`path.length === 0`): only the 3 start `'1'` cells and their 1-hop neighbors are visible.
  - While playing: only cells on `path` (ring 0), 1-hop neighbors of the current `head` (ring 1), and 2-hop neighbors of `head` (ring 2, slightly dimmed) are visible. All other cells are hidden in dark fog and ignore taps.
  - Full board reveals upon finishing.
- **Ranking**: Ascending total time `round((rawMs + penaltyMs) / 10)`.

#### 8. Memory Fog (`memory_fog`) — *Memory & Insight*
- **Structure**: **8 Waves** covering all 60 cells cumulatively (`4 + 5 + 6 + 7 + 8 + 9 + 10 + 11 = 60` cells; wave size = `3 + wave`).
- **Lives**: **3 Hearts** (`MEMORY_FOG_LIVES = 3`).
- **Wave Loop**:
  1. **Memorize Phase (`2,200ms`)**: `3 + wave` random unclaimed cells display sequential digits `1 .. (3 + wave)`. A shrinking progress bar animates on the HUD. Taps are ignored during memorization.
  2. **Recall Phase**: Digits vanish into fog. Player must tap the wave's cells in exact order `1 → 2 → … → (3 + wave)`.
  3. **Wave Clear**: All cells in the wave become permanently painted in candy pigment (`completed`), `wavesCleared = wave`, brief `650ms` transition (timer paused), advance to `wave + 1`.
  4. **Wave Mistake**: Tapping any wrong cell costs **1 Heart**, reveals the missed positions for `900ms`, and **re-deals the same wave** on remaining unpainted cells (unless 0 hearts remain, in which case already-hit cells of the final wave are preserved and the run ends).
- **Ranking**: More `clearedCells` always ranks higher (60/60 Master Clear at top), ties broken by faster `rawMs`:
  `totalCs = (60 - clearedCells) * 10,000,000 + round(rawMs / 10)`.

#### 9. Anomaly Hunt (`anomaly`) — *Memory & Insight*
- **Structure**: **3 Rounds** (`ANOMALY_ROUNDS = 3`). Each run randomly selects **3 distinct rules** without replacement from a pool of **8 strict `59:1` visual anomaly rules**:
  1. `missing_minus`: 59 negative numbers (`-11..-999`) + 1 positive number (`111..989`).
  2. `lone_minus`: 59 positive numbers (`101..999`) + 1 negative number (`-111..-989`).
  3. `lone_odd`: 59 even 3-digit numbers + 1 odd 3-digit number.
  4. `lone_even`: 59 odd 3-digit numbers + 1 even 3-digit number.
  5. `broken_palindrome`: 59 3-digit palindromes (`aba`) + 1 near-palindrome (`abc`, `c ≠ a`, visually twin digit).
  6. `lone_palindrome`: 59 non-palindromes + 1 3-digit palindrome (`aba`).
  7. `lone_two_digit`: 59 3-digit numbers (`100..999`) + 1 two-digit number (`12..98`).
  8. `broken_mult5`: 59 multiples of 5 + 1 non-multiple of 5 (ending in `3, 6, 8`).
- **Rules**: Find the single rule-breaking cell in each round. Transition (`450ms`) between rounds is excluded from `rawMs`.
- **Penalty**: Wrong tap adds **`+3.0s`** (`3000ms`), marks the wrong cell excluded (cannot be mis-tapped again), `mistakes++`.
- **Ranking**: Ascending total time `round((rawMs + penaltyMs) / 10)`.

#### 10. Sonar Hunt (`sonar`) — *Spatial Reasoning & Strategy*
- **Structure**: **5 Rounds** (`SONAR_ROUNDS = 5`). Each round hides 1 golden treasure at a random cell `sonarTarget` (never repeating the immediately previous target) and precomputes exact **Voronoi BFS shortest-path step distances** `dist[0..59]` (`dist[target] = 0`).
- **Core Mechanics**:
  - Board starts hidden (`sonar-hidden`). Tapping an unrevealed cell fires a sonar ping (`probes++`) revealing its exact BFS step distance `d` and coloring it on a 5-tier heat-map:
    - `d = 1`: Blazing Crimson (`#d93829`, white text) — adjacent to treasure!
    - `d = 2`: Warm Orange (`#fb923c`, dark ink)
    - `d = 3`: Sunlit Yellow (`#fbf068`, dark ink)
    - `d = 4`: Cool Cyan (`#7de6f5`, dark navy)
    - `d ≥ 5`: Ice Blue (`#bfd8fc`, dark navy)
    - `d = 0`: Golden Star `★` (`#f5b700`) — treasure found!
  - **3-Cell Sonar Trail Decay (`SONAR_TRAIL_LIMIT = 3`)**: Only the **3 most recent probes** stay visible on the board. On the 4th miss, the oldest revealed cell fades back into hidden fog, requiring short-term spatial memory during triangulation.
  - **Fleeing Treasure (`Rounds 3–5`)**: Starting in Round 3, if the player misses **4 consecutive probes** (`SONAR_SHIFT_STEP = 4`), the treasure **secretly moves 1 Voronoi step** to a neighboring cell (excluding the just-tapped cell), recomputes all BFS distances, clears all revealed sonar pings, and fires an orange alert (`"Treasure fled!"`).
  - Tapping a currently revealed cell is ignored. Transition (`620ms`) is excluded from `rawMs`.
- **Ranking**: Fewer total `probes` across 5 rounds always ranks higher; ties broken by faster `rawMs`:
  `totalCs = probes * 10,000,000 + round(rawMs / 10)` (`mistakes` is always `0`, `penaltyMs` is `0`).
- **Precision Bonus**: Completing all 5 rounds in **`≤ 18` total probes** (`SONAR_PAR_PROBES = 18`) awards the Zero-Mistake Focus Coin bonus (`+5` coins).

#### 11. Chroma Cluster (`cluster`) — *Spatial Reasoning & Strategy*
- **Structure**: **10 Rounds** (`CLUSTER_ROUNDS = 10`). Each round partitions the 60 Voronoi cells via multi-source randomized flood-fill into colored connected components (islands), exploiting irregular Voronoi polygon areas to create size-vs-area optical illusions.
- **Round Progression**:
  - **Rounds 1–3**: 4 colors (`blue ●`, `pink ▲`, `yellow ◆`, `mint ■`), strictly unique largest island with margin `1–2` cells (`components[0].size - components[1].size ∈ {1, 2}`).
  - **Round 4**: 4 colors, **exact 1-cell margin** (`components[0].size - components[1].size === 1`) and 3rd island within 3 cells.
  - **Rounds 5–10**: Upgrades to **5 colors** (adds `coral ★` `#FFA882` with star CVD marker), **12–15 seeds**, and enforces **exact 1-cell margin** (`size_1 - size_2 === 1`).
- **Rules**: Tap **any cell** belonging to the single connected component with the **most cells** (not necessarily the largest visual area).
- **Feedback**: Correct tap illuminates the entire winning island in gold stars (`450ms` transition excluded from `rawMs`). Wrong tap flashes error, reports `"That cluster only has N cells"`, and adds **`+3.0s`** (`3000ms`), `mistakes++`.
- **Ranking**: Ascending total time `round((rawMs + penaltyMs) / 10)`.

#### 12. Sum Link (`sumlink`) — *Spatial Reasoning & Strategy*
- **Structure**: Clear **20 adjacent pairs** (`SUMLINK_TARGET_PAIRS = 20`, painting 40 of 60 cells).
- **Tier Progression & Adjacency Rules**:
  - **No Neighbor Highlighting**: Selecting the 1st cell highlights ONLY that cell (`.sum-selected`); adjacent cells are **not** highlighted—players must visually read Voronoi shared edges themselves.
  - **Tier 1 (Pairs 1–5)**: Cell values `1..9`, target sums in `[10..15]` (first 2 pairs prefer `10`).
  - **Tier 2 (Pairs 6–12)**: Upon clearing Pair 5, all unclaimed cells refresh into `2..14`, target sums expand to `[13..22]`, firing a tier-up alert.
  - **Tier 3 (Pairs 13–20)**: Upon clearing Pair 12, all unclaimed cells refresh into `3..16`, target sums expand to `[16..27]`, firing a final tier-up alert.
  - **Anti-Deadlock Invariant**: After every cleared pair, `pickSumLinkTarget()` prefers a sum with `≥ 2` valid unclaimed adjacent pairs (fallback `≥ 1`); if none exist, unclaimed cells automatically reshuffle (with a guaranteed adjacent pair fallback) so the board can never deadlock.
- **Rules**: Tap unclaimed cell `A` (tap `A` again to deselect with no penalty), then tap unclaimed cell `B`. Valid iff `B ∈ neighbors[A]` AND `values[A] + values[B] === targetSum`.
- **Penalty**: Non-adjacent pair or wrong sum adds **`+2.0s`** (`2000ms`), deselects `A`, `mistakes++`.
- **Ranking**: Ascending total time `round((rawMs + penaltyMs) / 10)`.

#### 13. Contagion (`contagion`) — *Spatial Reasoning & Strategy*
- **Structure**: **3 Escalating Containment Stages** (`CONTAGION_STAGES = 3`).
- **Board & Stage Escalation**:
  - **Stage 1**: 60 unique integers in `[10, 99]`, **1 central outbreak seed**, spread interval **`2,100ms`**.
  - **Stage 2**: 60 unique integers in `[-99, 99] \ {0}` (**negative numbers active**), **2 separated outbreak seeds**, spread interval **`1,750ms`**.
  - **Stage 3**: 60 unique integers in `[-99, 99] \ {0}`, **3 separated outbreak seeds**, spread interval **`1,450ms`**.
- **Frontier & Firewall Mechanics**:
  - **Frontier**: Every uninfected, unfortified cell sharing a Voronoi edge with at least one infected cell glows with an amber warning outline (`contagion-frontier`).
  - **Build Wall**: Initially `contagionRule = 'max'`. Tapping the frontier cell with the **extreme value** (`max` when `'max'`, `min` when `'min'`) converts it into a permanent **Blue Firewall** (`contagion-wall`), incrementing `wallsBuilt` and `stageWallsBuilt`.
  - **Dynamic Rule Flip (Stages 2–3)**: Every **4 walls built in a stage** (`stageWallsBuilt % 4 === 0`), `contagionRule` flips between **Max ▲** and **Min ▼**, firing an accent alert and granting a **`+900ms`** spread buffer.
  - **Real-Time Virus Spread**: Every `spreadIntervalMs` (visualized by a live countdown bar in the HUD), the virus infects the **opposite-extreme frontier cell** (`min` frontier cell when rule is `'max'`; `max` frontier cell when rule is `'min'`).
  - **Mistake Penalty**: Clicking a non-frontier cell or wrong frontier extreme adds **`+2.0s`** (`2000ms`), `mistakes++`, and **accelerates the next spread tick by `700ms`** (clamped to `≥ 160ms` from now).
- **Stage Clear & Breach Conditions**:
  - **Stage Contained**: The moment `frontier.length === 0` (virus completely sealed by blue walls and board borders), `stagesCleared = stage`, advance to next stage (`620ms` transition excluded from `rawMs`; after Stage 3, run ends in 3/3 Master Containment).
  - **Breach (Game Over)**: If `infected.size >= 24` (`CONTAGION_BREACH_LIMIT = 24`), containment fails immediately and settles with current `stagesCleared` (`0..2`) and `wallsBuilt`.
- **Ranking**: More `stagesCleared` always ranks higher (3/3 full containment at top), ties broken by faster `rawMs + penaltyMs`:
  `totalCs = (3 - stagesCleared) * 10,000,000 + round((rawMs + penaltyMs) / 10)`.

---

### Tab 3: Daily & Arcade

#### 14. Peak Climber (`peak`) — *Daily Global Challenge & Free Practice*
- **Two Scopes**:
  - **Daily Global Seed (`daily = YYYY-MM-DD` UTC)**: Identical shape (`SHAPES[seededRandom("peak-shape-" + day)]`) and identical 60-cell board (`seededRandom("daily-v1-" + day + "-peak")`) for every player worldwide, resetting at `00:00 UTC`. Has its own dedicated Daily Leaderboard (`daily_YYYY-MM-DD_peak`).
  - **Free Practice (`daily = null`)**: Uses the player's currently selected shape and fresh random boards; submits to the all-time `peak` leaderboard.
- **Board Generation (`makePeakBoard`)**:
  - Carves a long simple backbone path (`42..47` cells) via DFS, assigns strictly ascending values from 60 distinct integers in `[-999, 999]` along the spine starting from the global minimum `sorted[0]` at `startIndex`, and scatters remaining values as trap peaks.
  - Computes exact theoretical maximum path length `optimalLength` in $O(V + E)$ via memoized DAG DFS (`peakOptimalLength`) and compares against a naive smallest-neighbor greedy climber (`greedySmallestPeak`). Prefers boards where `42 ≤ optimalLength ≤ 52` and `optimalLength - greedy ≥ 10`.
- **Rules**:
  - Starts pre-positioned on `startIndex` (minimum value).
  - Tap any **shared-edge neighbor** whose number is **strictly greater** than the current head cell's value (`values[next] > values[head]`).
  - Cannot backtrack. Game ends automatically when the head cell has 0 valid strictly-greater neighbors.
- **Penalty**: Wrong taps increment `mistakes` (`penaltyMs = 0`, no time penalty).
- **Ranking**: Longer `pathLength` always ranks higher; ties broken by faster `rawMs`:
  `totalCs = (60 - pathLength) * 10,000,000 + round(rawMs / 10)`.

---

## 4. Real-Time 1v1 Turf Duel (`duel`) & 12 Tactics

**1v1 Turf Duel** turns the 60-cell Voronoi board into a live head-to-head territory battle between **Player A (Sky Blue `#2b8be6`)** and **Player B (Coral Pink `#f05d72` + diagonal hatch pattern for CVD accessibility)**.

### 4.1 Matchmaking & Room Configuration
- **Public Live Lobby (Default Tab)**: Streams open public rooms (`isPublic: true`, TTL `15 minutes`, capped at `30` newest rooms). Players join any open room with 1 click.
- **Create / Join by 5-Digit Code**: Generates a random 5-digit room code (`00000`–`99999`), supports both public rooms and private invite-only rooms, and works for both signed-in and anonymous accounts.
- **Room Options**:
  - **Shape**: Any unlocked shape from the player's account (host chooses; both players share the identical silhouette).
  - **Variant**:
    - `order` (**1–60 Sequential Race**): Both players race to tap `1 → 60`.
    - `blitz` (**Dynamic Micro-Task Race**): Each step `1..60` deterministically picks a solvable micro-task from 14+ categories (`Largest`, `Smallest`, `Smallest Even`, `Largest Odd`, `Negative`, `> 800`, `1–49`, `Multiple of 3`, `Multiple of 5`, `2-Digit`, `3-Digit`, `Prime`, `Perfect Square`, `Ends in digit 0..9`) seeded by `focuscells-duel-task-${seed}-${step}`.
  - **Win Mode**:
    - `majority` (**First to 31**): Immediate walk-off victory at `31` cells.
    - `full` (**Full 60-Cell Board**): Plays until all 60 cells are claimed (allows a `30:30` draw).
  - **Tactics Toggle**: Enabled by default (`tacticsEnabled: true`) or pure skill (`false`).

### 4.2 Real-Time Synchronization & Gameplay Rules
- **Start Handshake**: When Player B joins, server sets `status = 'playing'` and `startAt = now + 3000ms` (synced 3-second countdown).
- **Atomic Claiming**: Each step `1..60` has a single authoritative slot (`claims/r{round}/{step}`). Whoever writes first wins that cell; the rival's UI immediately paints it in the rival's color and auto-advances to `step + 1` (opponent claims do **not** spam popup alerts).
- **Optimistic Local Overlay**: Local clicks paint immediately via an optimistic overlay (`optimisticClaims`) and reconcile cleanly against authoritative server snapshots (`materializeDuelRoom`).
- **Wrong-Tap Lockout**: Tapping a wrong cell locks input for **`800ms`** (`DUEL_WRONG_LOCK_MS`).
- **Rematch & Forfeit**: Leaving mid-match sets `forfeitBy` (awarding win to opponent). Post-match, either player can toggle `rematchReady[role] = true`; when both are ready, `round` increments, a new `seed` is generated, and a fresh 3-second countdown starts automatically.

### 4.3 The 12 Tactics System (`DUEL_TACTICS`)
- **Dealing**: When tactics are enabled, each round deterministically deals **3 random tactics independently to Player A and 3 to Player B** from the 12-tactic pool (overlap between players is allowed, though identical 3-of-3 hands are re-rolled).
- **Usage Rules**:
  - Each tactic can be cast **once per round**.
  - **3-second personal cast cooldown** (`DUEL_TACTIC_COOLDOWN_MS = 3000ms`) between a player's own casts.
  - Players **can still cast tactics while frozen**.
  - In the Waiting Room, players can tap any dealt tactic pill to preview its effect description (1st tactic auto-expanded).
  - Desktop keyboard shortcuts **`1`**, **`2`**, **`3`** cast slots 1–3.

| ID | Name | Short Label | Target | Duration / Limit | Reflectable? | Exact Effect |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| `shuffle` | Board Shift | Reshuffle | Shared | Instant | No | Deterministically reshuffles values of all **unclaimed** cells for both players simultaneously (preserves `1..60` bijection in `order` mode). |
| `freeze` | Deep Freeze | Freeze 30× | Opponent | 30 Taps | **Yes** | Covers opponent's board in ice; opponent must tap the ice overlay **30 times** to shatter it before claiming cells again. |
| `invert` | Gravity Flip | 180° Flip | Opponent | `8.0s` | **Yes** | Rotates opponent's entire board 180° upside-down for 8 seconds. |
| `fog` | Searchlight Fog | Fog 7s | Opponent | `7.0s` | **Yes** | Blankets opponent's board in dark fog; only a circular spotlight following their cursor/finger reveals cells. |
| `steal` | Territory Heist | Steal 1 Cell | Shared | Instant | **Yes** | Permanently flips ownership of the opponent's **most recently claimed cell** (`+1` self, `-1` opponent). Can trigger an immediate 31-cell walk-off win! |
| `radar` | Eagle Radar | Area Hint | Self | `2` Steps | No | Softly highlights the target cell and its Voronoi neighbors for the caster's next 2 steps. |
| `reflect` | Mirror Shield | Reflect 1× | Self | `12.0s` | No | Activates a golden shield for 12s that bounces the opponent's next reflectable attack back onto the attacker (single consumption). |
| `double` | Momentum Surge | Next +2 | Self | `8.0s` | No | Caster's next successful claim within 8s automatically claims the **subsequent step's target** too (`+2` cells in one move). |
| `ghost` | Ghost Ink | Blinking Ink | Opponent | `8.0s` | **Yes** | Opponent's cell numbers blink on/off for 8s (`700ms` visible / `900ms` invisible). |
| `mirror` | Mirror World | Flip X | Opponent | `8.0s` | **Yes** | Horizontally mirrors opponent's board and cell labels (`scaleX(-1)`) for 8s. |
| `amnesia` | Memory Haze | Hide Goal | Opponent | `7.0s` | **Yes** | Hides opponent's top target prompt for 7s (after a `1.2s` peek window when a new step starts). |
| `seal` | Tactic Seal | Lock 1 Skill | Opponent | Permanent (round) | **Yes** | Deterministically seals 1 of the opponent's unused, unsealed tactics for the remainder of the round. |

---

## 5. Progression, Focus Coins Economy & Daily Quests

### 5.1 Focus Coins Earning Rules (`settleRunRewards`)
Coins are awarded once per unique `run.id` when `qualifiesForClear(run)` is true:

| Reward Source | Coins | Condition |
| :--- | :---: | :--- |
| **Base Clear / Match Completion** | **`+10`** | Completing any qualifying solo run or non-forfeited 1v1 duel. |
| **Zero-Mistake / Precision / Duel Win** | **`+5`** | Satisfying `qualifiesForZeroMistake(run)` (see table below). |
| **First-Clear Mode Exploration Bonus** | **`+15`** | First time ever clearing a given mode (applies once per mode across all 15 modes: 14 solo + `duel` = up to `225` coins). |
| **New Personal Best (PB) Bonus** | **`+5`** | Beating a previous best on a solo mode (mutually exclusive with First-Clear on the very first run). |
| **Daily Play Streak** | **`+5` → `+20`** | First qualifying clear of a new UTC calendar day. Formula: `min(20, 5 + (streakDays - 1) * 3)` (Day 1: `+5`, Day 2: `+8`, Day 3: `+11`, Day 4: `+14`, Day 5: `+17`, Day 6+: `+20`). Resets to 1 if a UTC day is skipped. |
| **Daily Quests (3 per UTC day)** | **`+15` each** | Automatically claimed upon reaching target (`+45` coins/day max). |

### 5.2 Daily Quest Structure (`dailyQuestsFor(day)`)
Every UTC day deterministically assigns **3 quests** (2 fixed + 1 seeded rotating explore quest):
1. **Daily Play**: Complete `3` focus challenges today (`+15` coins).
2. **Flawless Focus**: Achieve `1` zero-mistake (or precision/duel-win) run today (`+15` coins).
3. **Rotating Explore Quest** (1 chosen via `seededRandom("focuscells-quests-v1-" + day)`):
   - Play 1 Brain Lab mode today (`+15` coins), OR
   - Play 1 Spatial Reasoning & Strategy mode (`sonar`, `cluster`, `sumlink`, `contagion`) today (`+15` coins), OR
   - Challenge Peak Climber once today (`+15` coins), OR
   - Play 1 Daily & Arcade mode (`peak` or `duel`) today (`+15` coins).

### 5.3 Per-Mode Clear & Zero-Mistake Qualification
| Mode | `qualifiesForClear(run)` | `qualifiesForZeroMistake(run)` |
| :--- | :--- | :--- |
| `order`, `chroma_single`, `chroma_cycle`, `snake`, `snake_hard`, `anomaly`, `cluster`, `sumlink` | Completed full run | `mistakes === 0` |
| `memory_fog` | `wavesCleared >= 1` | `clearedCells === 60 && mistakes === 0` |
| `blitz` | `hits >= 1` | `mistakes === 0` |
| `fuse` | `defused >= 5` | `false` *(endless burnout mode ends at 3 mistakes)* |
| `sonar` | Completed all 5 rounds | `probes <= 18` (`SONAR_PAR_PROBES`) |
| `contagion` | `stagesCleared >= 1 \|\| wallsBuilt >= 8` | `stagesCleared === 3 && mistakes === 0` |
| `peak` | `pathLength >= 2` | `mistakes === 0` |
| `duel` | `!run.forfeitBy` | `Boolean(run.won)` |

### 5.4 Shape Collection Unlocks
- **Geometric Series (6 shapes)**: Always unlocked (`FREE_SHAPES`), cost `0`.
- **Animal Geometric Series (12 shapes)**: Locked by default (`LOCKABLE_SHAPES`), cost **`500 Focus Coins`** each (`ANIMAL_UNLOCK_COST = 500`).
- **Account Binding**: Unlocked shape IDs are persisted strictly in the authenticated player's cloud/account profile (never granted via untrusted local storage). Guests can earn coins and preview locked shapes, and are prompted to sign in to unlock and sync.
- **Pacing Note**: At ~100–130 coins/day for an active player (3 daily quests + streak + clears + first-clear bonuses), unlocking an Animal Geometric shape takes roughly 3–5 days of play, creating a rewarding long-term collection loop across all 12 animals (`6,000` coins total).

---

## 6. Scoring, Leaderboards & Anti-Cheat Invariants

### 6.1 Universal Single-Key Ranking (`totalCs`, Ascending = Better)
All 14 solo modes sort on a single integer key `totalCs` ascending, with tie-breakers:
`compareRecords(a, b) = (a.totalCs - b.totalCs) || (a.mistakes - b.mistakes) || (a.achievedAt - b.achievedAt)`

| Mode(s) | `penaltyMs` | `totalCs` Formula (Lower = Better) | Min `rawMs` Anti-Cheat Floor |
| :--- | :--- | :--- | :---: |
| `order`, `chroma_single`, `chroma_cycle`, `snake`, `snake_hard`, `sumlink` | `mistakes * 2000` | `round((rawMs + penaltyMs) / 10)` | `3000ms` (`order`) / `2000ms` (others) |
| `anomaly`, `cluster` | `mistakes * 3000` | `round((rawMs + penaltyMs) / 10)` | `2000ms` |
| `memory_fog` | `0` | `(60 - clearedCells) * 10,000,000 + round(rawMs / 10)` | `2000ms` |
| `blitz` | `mistakes * 3000` | `1,000,000 - blitzPoints` | `3000ms` |
| `fuse` | `0` | `1,000,000 - fuseScore` | `3000ms` |
| `peak` | `0` | `(60 - pathLength) * 10,000,000 + round(rawMs / 10)` | `2000ms` |
| `sonar` | `0` | `probes * 10,000,000 + round(rawMs / 10)` | `2000ms` |
| `contagion` | `mistakes * 2000` | `(3 - stagesCleared) * 10,000,000 + round((rawMs + penaltyMs) / 10)` | `2000ms` |

### 6.2 Focus Score (`80..200` Fun Performance Index)
- **Speed Modes**: `clamp(80, 200, round(200 - (totalCs / 100 / benchmark) * 70 - mistakes * 3))`
  - Benchmarks (seconds): `order: 150`, `snake: 115`, `snake_hard: 150`, `chroma_single: 45`, `chroma_cycle: 65`, `anomaly: 35`, `cluster: 50`, `sumlink: 55`.
- **Blitz**: `clamp(80, 200, round(80 + min(120, blitzPoints / 25000 * 120) - mistakes * 2))`.
- **Fuse**: `clamp(80, 200, round(80 + min(120, fuseScore / 15000 * 120)))`.
- **Memory Fog**: `clamp(80, 200, round(80 + (clearedCells / 60) * (95 + max(0, 25 - rawMs / 1000 / 120 * 20)) - mistakes * 4))`.
- **Peak**: `clamp(80, 200, round(80 + (pathLength / optimalLength) * (105 + max(0, 15 - rawMs / 1000 / 240 * 15)) - mistakes * 2))`.
- **Sonar**: `clamp(80, 200, round(80 + max(0, 120 - max(0, probes - 5) * 4)))`.
- **Contagion**: `clamp(80, 200, round(80 + (stagesCleared / 3) * (100 + max(0, 20 - (rawMs + penaltyMs) / 1000 / 90 * 20)) - mistakes * 3))`.

### 6.3 Server Validation & Account Rules
- **Nickname**: `3..16` chars (`[A-Za-z0-9_\p{Han}]`), profanity-filtered, case-insensitive unique (`nicknameKey`), **90-day cooldown** between nickname changes (`7,776,000,000 ms`).
- **Per-Mode Record Isolation**: Extra fields (`clearedCells`, `wavesCleared`, `blitzPoints`, `hits`, `maxCombo`, `pathLength`, `optimalLength`, `fuseScore`, `defused`, `probes`, `stagesCleared`, `wallsBuilt`) are strictly allowed **only** on their owning mode(s) and must pass mathematical consistency bounds (e.g., `blitzPoints <= hits * 500 + floor(hits / 60) * 1000`, `fuseScore ∈ [defused * 100, min(1000000, defused * 450)]`, `probes ∈ [5, 300]`, `stagesCleared ∈ [0, 3]`, `wallsBuilt ∈ [0, 180]`, `rawMs ≤ 86,400,000`).
- **Daily Scope Restriction**: `daily` field (`YYYY-MM-DD`) is strictly permitted only for `mode == 'peak'`; all other modes enforce `daily == null`.

---

## 7. Visual Design, Audio & UX Architecture

### 7.1 Color System & Tokens
- **Canvas & Surfaces**: Warm paper `#f5efe1` (outer), `#fffdf8` (cards & cells), `#e8e0d1` (controls), `#2e2822` (primary ink), `#6b532b` (warm bronze accent).
- **Candy 6-Color Completion Palette (`PALETTE`)**: `#FBF068` (Yellow), `#F4A9EE` (Pink), `#82E8BC` (Mint), `#7DE6F5` (Cyan), `#FAD4DE` (Blush), `#B8C8FF` (Periwinkle).
- **3D Arcade Category Tab Rail**: Deep espresso bezel (`#3c3024 → #281f16`) with WCAG AA color-coded raised keycaps:
  - Classic Core: Emerald (`#0e7a56 → #095c41`)
  - Brain Lab: Flame Coral-Red (`#c93d12 → #a81b25`)
  - Daily & Arcade: Arcade Royal Blue (`#1b66c9 → #13489e`)
- **Chroma / Cluster Palette (with CVD Symbols)**:
  - Blue `●`: fill `#8AD8FF`, stroke `#6ab8df`, ink `#0f507a`
  - Pink `▲`: fill `#F4A9EE`, stroke `#d68bd0`, ink `#75246f`
  - Yellow `◆`: fill `#FBF068`, stroke `#d9cc52`, ink `#6e5200`
  - Mint `■` *(Cluster)*: fill `#7EE5B8`, stroke `#56c292`, ink `#0f5132`
  - Coral `★` *(Cluster Rounds 5–10)*: fill `#FFA882`, stroke `#d97248`, ink `#7c2d12`
- **Contagion Palette**: Infected `#c81e1e` (white text), Frontier `#fff2cf` (`#d97706` `2.8px` stroke, `#7c2d12` text), Blue Wall `#1e63d6` (white text).
- **1v1 Turf Duel**: Player A Sky Blue `#2b8be6`, Player B Coral Pink `#f05d72` + subtle white diagonal hatch overlay.

### 7.2 Layout & Interactive Polish
- **Desktop (`≥ 960px`)**: Two-column layout (`max-width: 980px`). Left column (`344px`, sticky): interactive Voronoi preview stage (tapping any polygon blooms candy color + plays a pentatonic marimba chime), categorized shape dropdown (2 filter pills: `All (18)`, `Geometric (6)`, `Animals (12)`), 6-chip quick showcase strip, and always-visible Focus Coins & Daily Quests progress bar. Right column: 3D arcade category tabs and mode cards.
- **Mobile & Landscape**: Responsive single-column lobby; compact gameplay HUD with `≥ 44px` touch targets everywhere; landscape play moves controls into a side column so the entire board fits without scrolling.
- **Game Feel & Safety**:
  - **Hit Feedback**: `220ms` cell scale pop (`0.95 → 1.045 → 1`), paint ripple, floating SVG callouts (`+100`, `FEVER`, `+2s`, `−1 ♥`).
  - **Error Feedback**: `280ms` horizontal board shake (`±3px`) + brief red highlight on the tapped cell only (**no red border around the outer board**).
  - **Live Alert Pill**: Compact single-line status toast hovering above the board, auto-dismissing after **`1.0s`** (`1000ms`).
  - **Celebration**: 18-piece Voronoi confetti burst + 4-note fanfare on completion, PB, or 1v1 win.
  - **2-Tap Armed Restart Guard**: Clicking Restart when a run has active progress arms the button (`"Restart?"`) for 3s instead of immediately wiping progress.
  - **Keyboard Shortcuts**: `P` / `Esc` pause & resume; `Z` / `Backspace` snake undo; `1` / `2` / `3` 1v1 tactics; `R` quick replay; click board cover to skip 3s countdown.
  - **Shareable Result Card**: Renders a `1080 × 1350` PNG poster featuring the player's finished colored Voronoi mosaic, primary metric, Focus Score, and World Rank estimate.

### 7.3 Procedural Audio Specification
No external audio files are required—all sound effects are synthesized cleanly:
- **Correct Hit (Dual-Oscillator Pentatonic Marimba)**:
  - Ratios: `[1, 9/8, 5/4, 3/2, 5/3, 2, 9/4, 5/2]`, base `440 Hz`, pitch step = `floor(combo / 3) % 8`.
  - Layer 1: Triangle wave at `f`, Layer 2: Sine wave at `2f` (`0.28` relative gain).
  - Envelope: `0.001 → 0.095` over `12ms`, exponential decay to `0.001` at `190ms` (stop `210ms`).
- **Error / Spread / Burnout**:
  - Triangle wave sweeping `190 Hz → 92 Hz` exponentially over `150ms`, gain `0.11 → 0.001` over `180ms`.
- **Victory / PB Fanfare**:
  - 4-note ascending C-major arpeggio `[523.25, 659.25, 783.99, 1046.5 Hz]` (C5–E5–G5–C6), staggered `75ms` apart, triangle wave, `15ms` attack, `340ms` exponential decay.

---

## 8. Canonical Data Models & Porting Checklist

### 8.1 Data Schemas

```json
// PlayerProfile (Account-Bound Cloud Document)
{
  "uid": "string",
  "nickname": "string (3..16 chars)",
  "nicknameKey": "string (lowercase unique)",
  "nicknameChangedAt": "timestamp",
  "coins": 0,
  "unlockedShapes": ["cat", "dolphin"],        // Subset of 12 Animal Geometric IDs
  "clearedModes": ["order", "sonar", "duel"],  // Tracks +15 first-clear eligibility
  "streak": { "count": 4, "lastDay": "2026-12-16" },
  "best": { "<boardKey>": { "...LeaderboardRecord" } },
  "history": [ /* up to 30 recent LeaderboardRecords */ ]
}
```

```json
// LeaderboardRecord (Per-Board Personal Best)
{
  "id": "uuid-v4",
  "uid": "string",
  "nickname": "string",
  "mode": "order | chroma_single | chroma_cycle | blitz | fuse | snake | snake_hard | memory_fog | anomaly | sonar | cluster | sumlink | contagion | peak",
  "shape": "circle | heart | hexagon | octagram | brain | butterfly | cat | dog | hamster | pig | panda | tiger | lion | elephant | dolphin | manta_ray | rabbit | bat",
  "daily": "null | YYYY-MM-DD (peak only)",
  "rawMs": 42310,
  "penaltyMs": 2000,
  "totalCs": 4431,
  "mistakes": 1,
  "score": 168,
  "achievedAt": 1797430000000
  // Mode-specific optional fields:
  // memory_fog: clearedCells (0..60), wavesCleared (0..8)
  // blitz:      blitzPoints (0..1000000), hits (0..5000), maxCombo (0..hits)
  // fuse:       fuseScore (0..1000000), defused (0..5000), maxCombo (0..defused)
  // peak:       pathLength (2..60), optimalLength (pathLength..60)
  // sonar:      probes (5..300)
  // contagion:  stagesCleared (0..3), wallsBuilt (0..180)
}
```

```json
// DuelRoom (Real-Time Multiplayer State — Event Sourced)
{
  "code": "48291",
  "status": "waiting | playing | finished",
  "isPublic": true,
  "variant": "order | blitz",
  "winMode": "majority | full",
  "shape": "butterfly",
  "tacticsEnabled": true,
  "round": 1,
  "seed": "duel-48291-r1-...",
  "startAt": 1797430003000,
  "hostUid": "uidA",
  "hostName": "Player A",
  "guestUid": "uidB",
  "guestName": "Player B",
  "claims": { "r1": { "1": { "by": "A", "cell": 14, "at": 1797430004120 } } },
  "tactics": { "r1": { "A_freeze": { "id": "freeze", "by": "A", "step": 5, "at": 1797430009000, "salt": "x9k" } } },
  "rematchReady": { "A": false, "B": false },
  "forfeitBy": null,
  "updatedAt": 1797430009000
}
```

### 8.2 Platform Porting Implementation Order
1. **Math & Geometry Core**: Port `seededRandom`, `shuffle`, the 6 Geometric outlines + author the 12 Animal Geometric silhouettes, Voronoi half-plane clipper + 18-pass Lloyd relaxation, `labelPosition`, and `buildAdjacency`. Run automated geometry assertions (`60` cells, `radius >= 0.78 * mean`, connected graph) across all 18 shapes.
2. **Solo Mode Engines**: Port the deterministic generators and state machines for all 14 solo modes as pure, UI-independent modules with deterministic unit tests.
3. **Board Renderer & Input**: Implement polygon rendering, dynamic font scaling based on `cell.radius`, hit-testing (point-in-polygon or native polygon colliders), heat-maps, CVD markers, fuse perimeter rings, and snake/peak ribbons.
4. **Audio, Haptics & Juice**: Implement the procedural pentatonic marimba synth, error drop, fanfare, cell pop, floating callouts, confetti, and 1.0s live alert banner.
5. **Progression & Economy**: Port Focus Coins (`+10 / +5 / +15 / +5`), UTC daily streak, 3 UTC daily quests, and the **500-coin** unlock flow for the 12 Animal Geometric shapes.
6. **Backend, Leaderboards & 1v1 Multiplayer**: Implement single-key `totalCs` leaderboards with server-side anti-cheat validation, UTC daily Peak Climber board, public 1v1 live lobby, atomic step claiming, and deterministic replay of the 12 tactics.
