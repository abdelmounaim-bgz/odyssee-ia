"use client";

import { motion } from "motion/react";
import { MAP_WIDTH, smoothPath } from "./geometry";

interface PathSvgProps {
  points: { x: number; y: number }[];
  height: number;
  /** Number of points (from the start) covered by the solid, "travelled" path. */
  travelled: number;
  color: string;
  delay?: number;
}

/** S-curve path behind the nodes: solid and drawn progressively up to the current lesson, dashed after. */
export function PathSvg({ points, height, travelled, color, delay = 0 }: PathSvgProps) {
  const full = smoothPath(points);
  const solid = travelled >= 2 ? smoothPath(points.slice(0, travelled)) : "";

  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute left-0 top-0"
      width={MAP_WIDTH}
      height={height}
      viewBox={`0 0 ${MAP_WIDTH} ${height}`}
      fill="none"
    >
      <path d={full} stroke={color} strokeOpacity={0.28} strokeWidth={7} strokeLinecap="round" strokeDasharray="1 16" />
      {solid && (
        <>
          <motion.path
            d={solid}
            stroke={color}
            strokeOpacity={0.18}
            strokeWidth={18}
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, delay, ease: "easeInOut" }}
          />
          <motion.path
            d={solid}
            stroke={color}
            strokeWidth={8}
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, delay, ease: "easeInOut" }}
          />
        </>
      )}
    </svg>
  );
}
