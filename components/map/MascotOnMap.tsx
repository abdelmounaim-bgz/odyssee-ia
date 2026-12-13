"use client";

import { motion } from "motion/react";
import { Nova } from "@/components/mascot/Nova";
import { NODE } from "./geometry";

const SIZE = 76;

/** Nova standing next to the current lesson node, on the side away from the curve. */
export function MascotOnMap({
  x,
  y,
  offset,
  from,
}: {
  x: number;
  y: number;
  offset: number;
  /** Previous node position: Nova hops from there to here. */
  from?: { x: number; y: number };
}) {
  const left = offset >= 0 ? x - NODE / 2 - SIZE - 10 : x + NODE / 2 + 10;
  if (from) {
    const dx = from.x - x;
    const dy = from.y - y;
    return (
      <motion.div
        className="pointer-events-none absolute"
        style={{ left, top: y - SIZE / 2 - 6, width: SIZE, height: SIZE, zIndex: 3 }}
        initial={{ x: dx, y: dy }}
        animate={{ x: [dx, dx / 2, 0], y: [dy, dy / 2 - 50, 0] }}
        transition={{ delay: 1.5, duration: 0.7, ease: "easeInOut" }}
      >
        <Nova mood="celebrating" size={SIZE} label="" />
      </motion.div>
    );
  }
  return (
    <motion.div
      className="pointer-events-none absolute"
      style={{ left, top: y - SIZE / 2 - 6, width: SIZE, height: SIZE, zIndex: 1 }}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.6, type: "spring", stiffness: 260, damping: 18 }}
    >
      <Nova mood="happy" size={SIZE} label="" />
    </motion.div>
  );
}
