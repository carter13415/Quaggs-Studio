/**
 * Isometric block terrain drawn as plain SVG. A tower of accent blocks rises
 * from the middle and a dashed outline marks the next block to be placed.
 * Blocks drop into place once on load; reduced-motion users see it static.
 */

const A = 24; // half width of a block's top face
const H = 26; // height of a block's side faces

// Column heights, indexed [y][x].
const HEIGHTS = [
  [1, 1, 2, 2, 1, 1, 0],
  [1, 2, 2, 3, 2, 1, 1],
  [2, 2, 3, 3, 2, 2, 1],
  [1, 2, 3, 4, 3, 2, 1],
  [1, 2, 2, 3, 2, 2, 1],
  [0, 1, 2, 2, 2, 1, 1],
  [0, 1, 1, 1, 1, 1, 0],
];

// Columns whose top block uses the accent material.
const ACCENT_TOPS = new Set(["4,2", "2,4", "5,3"]);
// Extra accent blocks stacked on the centre column.
const TOWER = { x: 3, y: 3, extra: 2 };
const GHOST = { x: 3, y: 3, z: 6 };

type Material = "stone" | "accent";

const FACES: Record<Material, { top: string; left: string; right: string }> = {
  stone: { top: "#3a3448", left: "#29243a", right: "#1d1a27" },
  accent: { top: "#9b78f2", left: "#6a3fd0", right: "#4a2a93" },
};

interface Block {
  x: number;
  y: number;
  z: number;
  material: Material;
}

function buildBlocks(): Block[] {
  const blocks: Block[] = [];
  HEIGHTS.forEach((row, y) =>
    row.forEach((height, x) => {
      for (let z = 0; z < height; z++) {
        const isTop = z === height - 1;
        blocks.push({ x, y, z, material: isTop && ACCENT_TOPS.has(`${x},${y}`) ? "accent" : "stone" });
      }
    }),
  );
  const base = HEIGHTS[TOWER.y][TOWER.x];
  for (let i = 0; i < TOWER.extra; i++) {
    blocks.push({ x: TOWER.x, y: TOWER.y, z: base + i, material: "accent" });
  }
  // Painter's order: back to front, bottom to top.
  return blocks.sort((a, b) => a.x + a.y - (b.x + b.y) || a.z - b.z || a.x - b.x);
}

function origin(x: number, y: number, z: number) {
  return { sx: (x - y) * A, sy: ((x + y) * A) / 2 - z * H };
}

function pts(list: [number, number][]) {
  return list.map(([px, py]) => `${px},${py}`).join(" ");
}

function faces(x: number, y: number, z: number) {
  const { sx, sy } = origin(x, y, z);
  return {
    top: pts([[sx, sy], [sx + A, sy + A / 2], [sx, sy + A], [sx - A, sy + A / 2]]),
    left: pts([[sx - A, sy + A / 2], [sx, sy + A], [sx, sy + A + H], [sx - A, sy + A / 2 + H]]),
    right: pts([[sx, sy + A], [sx + A, sy + A / 2], [sx + A, sy + A / 2 + H], [sx, sy + A + H]]),
  };
}

const BLOCKS = buildBlocks();
const GHOST_FACES = faces(GHOST.x, GHOST.y, GHOST.z);

// Bounds: x from -(6)*A - A to 6*A + A; y from tallest top to front-bottom.
const MIN_X = -7 * A;
const WIDTH = 14 * A;
const MIN_Y = origin(GHOST.x, GHOST.y, GHOST.z).sy - 4;
const MAX_Y = origin(6, 6, 0).sy + A + H + 4;

export function VoxelScene({ className }: { className?: string }) {
  return (
    <svg
      viewBox={`${MIN_X} ${MIN_Y} ${WIDTH} ${MAX_Y - MIN_Y}`}
      className={className}
      role="img"
      aria-label="Isometric block terrain with a purple tower and an outline marking the next block to be placed"
    >
      {BLOCKS.map((b, i) => {
        const f = faces(b.x, b.y, b.z);
        const c = FACES[b.material];
        return (
          <g
            key={`${b.x}-${b.y}-${b.z}`}
            className="animate-block-drop"
            style={{ animationDelay: `${(b.x + b.y) * 45 + b.z * 30 + (i % 3) * 8}ms` }}
          >
            <polygon points={f.left} fill={c.left} />
            <polygon points={f.right} fill={c.right} />
            <polygon points={f.top} fill={c.top} stroke="#0e0d12" strokeOpacity="0.55" strokeWidth="0.8" />
          </g>
        );
      })}
      <g
        className="animate-block-drop"
        style={{ animationDelay: "900ms" }}
        fill="none"
        stroke="#bba3f7"
        strokeWidth="1.4"
        strokeDasharray="4 4"
        strokeLinejoin="round"
      >
        <polygon points={GHOST_FACES.top} />
        <polygon points={GHOST_FACES.left} />
        <polygon points={GHOST_FACES.right} />
      </g>
    </svg>
  );
}
