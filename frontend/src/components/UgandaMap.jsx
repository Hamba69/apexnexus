import React, { useMemo } from "react";
import { STATUS_COLORS } from "./StatusBadge";

/**
 * Interactive SVG map of Uganda with directive markers positioned by lat/lng.
 * Uses a stylized outline polygon (not geographically exact but recognizable).
 * viewBox 0 0 640 640.  Projection: linear on lat/lng within Uganda bounds.
 *
 * Props:
 *   - directives: array of directive objects with lat, lng, status, id, title
 *   - selectedId: currently-selected directive id (highlights the marker)
 *   - onSelect: (directive) => void
 */

const VB = 640;

// Uganda geographic bounds
const LAT_MAX = 4.30;   // northern edge
const LAT_MIN = -1.60;  // southern edge
const LNG_MIN = 29.45;  // western edge
const LNG_MAX = 35.05;  // eastern edge

const project = (lat, lng) => {
  const x = ((lng - LNG_MIN) / (LNG_MAX - LNG_MIN)) * VB;
  const y = ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * VB;
  return { x, y };
};

// Simplified Uganda outline — clockwise from north-west corner.
// Values are approximate but produce a recognizable silhouette.
const UGANDA_OUTLINE = [
  // North (South Sudan border) — west to east
  [3.65, 30.75], [3.79, 31.15], [3.72, 31.55], [3.68, 32.05], [3.86, 32.35],
  [3.75, 32.95], [3.61, 33.55], [3.79, 33.90], [4.07, 34.05], [3.90, 34.35],
  [3.51, 34.60], [3.75, 34.85],
  // East (Kenya border) — north to south
  [3.20, 34.90], [2.75, 34.72], [2.30, 34.85], [1.90, 34.82], [1.42, 34.62],
  [1.10, 34.75], [0.95, 34.60], [0.60, 34.55], [0.30, 34.55], [-0.05, 34.35],
  // Lake Victoria coast / Tanzania border — east to west
  [-0.55, 33.95], [-0.90, 33.75], [-1.05, 33.55], [-1.10, 33.10],
  [-1.06, 32.85], [-1.05, 32.45], [-1.00, 31.95], [-1.10, 31.55],
  [-1.10, 31.30], [-1.35, 31.05], [-1.48, 30.75],
  // West (Rwanda + DRC border) — south to north
  [-1.30, 30.45], [-1.10, 30.05], [-1.05, 29.85], [-0.87, 29.75],
  [-0.75, 29.65], [-0.55, 29.62], [-0.25, 29.82], [0.10, 29.80],
  [0.30, 29.72], [0.65, 29.85], [0.85, 30.08], [1.05, 29.85],
  [1.15, 30.40], [1.55, 30.72], [1.85, 30.80], [2.15, 31.10],
  [2.45, 30.82], [2.80, 30.85], [3.05, 30.70], [3.20, 30.78],
  [3.45, 30.95], [3.65, 30.75],
];

// Lake Victoria (stylised) — an ellipse hint in the SE
const LAKE_CENTER = project(-0.75, 33.15);

// Prevent markers within the same regional hub from stacking by spreading
// them in a concentric ring around the region centroid.
function spreadOverlaps(directives) {
  const buckets = new Map();
  directives.forEach((d) => {
    const key = d.region || `${d.lat.toFixed(2)}_${d.lng.toFixed(2)}`;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(d);
  });

  const out = [];
  buckets.forEach((entries) => {
    if (entries.length === 1) {
      const { x, y } = project(entries[0].lat, entries[0].lng);
      out.push({ ...entries[0], _x: x, _y: y });
    } else {
      // Centroid of the group
      const cx =
        entries.reduce((s, e) => s + e.lng, 0) / entries.length;
      const cy =
        entries.reduce((s, e) => s + e.lat, 0) / entries.length;
      const { x: px, y: py } = project(cy, cx);
      const n = entries.length;
      const ringRadius = n <= 4 ? 14 : n <= 7 ? 20 : 26;
      entries.forEach((d, i) => {
        const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
        out.push({
          ...d,
          _x: px + Math.cos(angle) * ringRadius,
          _y: py + Math.sin(angle) * ringRadius,
        });
      });
    }
  });
  return out;
}

const outlinePathD = (() => {
  const pts = UGANDA_OUTLINE.map(([lat, lng]) => project(lat, lng));
  return (
    "M " + pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L ") + " Z"
  );
})();

export default function UgandaMap({ directives, selectedId, onSelect }) {
  const laidOut = useMemo(() => spreadOverlaps(directives), [directives]);

  return (
    <div className="w-full" data-testid="uganda-map">
      <svg
        viewBox={`0 0 ${VB} ${VB}`}
        className="w-full h-auto"
        role="img"
        aria-label="Uganda directive map"
      >
        {/* Background grid — very faint */}
        <defs>
          <pattern id="nx-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path
              d="M 32 0 L 0 0 0 32"
              fill="none"
              stroke="#EDEBE6"
              strokeWidth="0.5"
            />
          </pattern>
          <radialGradient id="lake-grad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#DCEFEE" />
            <stop offset="100%" stopColor="#F0F7F6" />
          </radialGradient>
        </defs>

        <rect width={VB} height={VB} fill="url(#nx-grid)" />

        {/* Uganda landmass */}
        <path
          d={outlinePathD}
          fill="#F1EFEB"
          stroke="#08786E"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Lake Victoria stylised */}
        <ellipse
          cx={LAKE_CENTER.x}
          cy={LAKE_CENTER.y + 24}
          rx="70"
          ry="42"
          fill="url(#lake-grad)"
          stroke="#B5DED9"
          strokeWidth="1"
        />
        <text
          x={LAKE_CENTER.x}
          y={LAKE_CENTER.y + 28}
          textAnchor="middle"
          fontSize="10"
          fill="#5B8A85"
          fontFamily="IBM Plex Mono, monospace"
          letterSpacing="1.5"
        >
          LAKE VICTORIA
        </text>

        {/* Compass rose */}
        <g transform={`translate(${VB - 60}, 40)`}>
          <circle r="18" fill="#fff" stroke="#D6D2CC" strokeWidth="1" />
          <text
            textAnchor="middle"
            y="-8"
            fontSize="9"
            fill="#6B6E73"
            fontFamily="IBM Plex Mono, monospace"
          >
            N
          </text>
          <path d="M 0 -4 L -4 8 L 0 4 L 4 8 Z" fill="#08786E" />
        </g>

        {/* Directive markers */}
        {laidOut.map((d) => {
          const isSelected = selectedId === d.id;
          const color = STATUS_COLORS[d.status] || "#2563EB";
          const r = isSelected ? 9 : 7;
          return (
            <g
              key={d.id}
              transform={`translate(${d._x}, ${d._y})`}
              className="cursor-pointer"
              onClick={() => onSelect && onSelect(d)}
              data-testid={`map-marker-${d.id}`}
            >
              {isSelected && (
                <circle
                  r={r}
                  fill={color}
                  className="nx-marker-pulse"
                  opacity="0.35"
                />
              )}
              <circle
                r={r}
                fill={color}
                stroke="#fff"
                strokeWidth="2"
                style={{ transition: "r 0.15s ease" }}
              />
              {isSelected && (
                <circle
                  r={r + 4}
                  fill="none"
                  stroke={color}
                  strokeWidth="1.5"
                  opacity="0.5"
                />
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
