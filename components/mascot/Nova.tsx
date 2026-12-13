"use client";

import { motion } from "motion/react";
import { useId } from "react";
import type { MascotMood } from "@/content/schema";

interface NovaProps {
  mood?: MascotMood;
  size?: number;
  idle?: boolean;
  className?: string;
  label?: string;
}

const INK = "#1D1B33";
const EYE = "#7FE3FF";
const CORAL = "#FF7A59";
const PRIMARY = "#3B4BDB";

/** Arm rotation (deg) per mood: [left, right]. 0 = horizontal, pointing outwards. */
const ARMS: Record<MascotMood, [number, number]> = {
  happy: [-28, 28],
  thinking: [-30, -70],
  explaining: [55, 25],
  surprised: [35, -35],
  celebrating: [62, -62],
};

function Eyes({ mood }: { mood: MascotMood }) {
  if (mood === "celebrating") {
    return (
      <g stroke={EYE} strokeWidth={3.4} strokeLinecap="round" fill="none">
        <path d="M43 60 Q49 52 55 60" />
        <path d="M65 60 Q71 52 77 60" />
      </g>
    );
  }
  const r = mood === "surprised" ? 6.5 : 5.2;
  const dx = mood === "thinking" ? 2.5 : 0;
  const dy = mood === "thinking" ? -2.5 : 0;
  return (
    <motion.g
      style={{ transformBox: "fill-box", originX: 0.5, originY: 0.5 }}
      animate={{ scaleY: [1, 1, 0.12, 1] }}
      transition={{ duration: 4.2, times: [0, 0.9, 0.95, 1], repeat: Infinity, ease: "easeInOut" }}
    >
      <circle cx={49 + dx} cy={58 + dy} r={r} fill={EYE} />
      <circle cx={71 + dx} cy={58 + dy} r={r} fill={EYE} />
      {/* eye shine */}
      <circle cx={47 + dx} cy={56 + dy} r={1.6} fill="#fff" opacity={0.9} />
      <circle cx={69 + dx} cy={56 + dy} r={1.6} fill="#fff" opacity={0.9} />
    </motion.g>
  );
}

function Mouth({ mood }: { mood: MascotMood }) {
  switch (mood) {
    case "happy":
      return <path d="M52 68 Q60 75 68 68" stroke={EYE} strokeWidth={3} strokeLinecap="round" fill="none" />;
    case "thinking":
      return <path d="M55 70 Q60 68.5 66 70" stroke={EYE} strokeWidth={3} strokeLinecap="round" fill="none" />;
    case "explaining":
      return <path d="M52 67 Q60 77 68 67 Z" fill={EYE} stroke={EYE} strokeWidth={1.5} strokeLinejoin="round" />;
    case "surprised":
      return <ellipse cx={60} cy={70} rx={3.6} ry={4.2} fill={EYE} />;
    case "celebrating":
      return <path d="M49 66 Q60 80 71 66 Z" fill={EYE} stroke={EYE} strokeWidth={1.5} strokeLinejoin="round" />;
  }
}

function Extras({ mood }: { mood: MascotMood }) {
  if (mood === "thinking") {
    return (
      <g fill={INK} opacity={0.35}>
        {[
          [97, 26, 2.5],
          [104, 18, 3.2],
          [111, 9, 4],
        ].map(([cx, cy, r], i) => (
          <motion.circle
            key={i}
            cx={cx}
            cy={cy}
            r={r}
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.25 }}
          />
        ))}
      </g>
    );
  }
  if (mood === "surprised") {
    return (
      <g stroke={CORAL} strokeWidth={2.5} strokeLinecap="round">
        <path d="M48 12 L44 7" />
        <path d="M72 12 L76 7" />
        <path d="M60 4 L60 0.5" />
      </g>
    );
  }
  if (mood === "celebrating") {
    const sparkle = "M0 -6 L1.5 -1.5 L6 0 L1.5 1.5 L0 6 L-1.5 1.5 L-6 0 L-1.5 -1.5 Z";
    return (
      <g>
        {[
          [14, 30, "#F5B83D", 0],
          [106, 36, CORAL, 0.3],
          [100, 10, PRIMARY, 0.6],
          [20, 8, "#22A06B", 0.9],
        ].map(([x, y, c, d], i) => (
          <motion.path
            key={i}
            d={sparkle}
            fill={c as string}
            transform={`translate(${x} ${y})`}
            animate={{ scale: [0.6, 1.15, 0.6], opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 1.4, repeat: Infinity, delay: d as number }}
            style={{ transformBox: "fill-box", originX: 0.5, originY: 0.5 }}
          />
        ))}
      </g>
    );
  }
  return null;
}

export function Nova({ mood = "happy", size = 96, idle = true, className, label }: NovaProps) {
  const gid = useId().replace(/:/g, "");
  const [leftArm, rightArm] = ARMS[mood];
  const spring = { type: "spring" as const, stiffness: 220, damping: 16 };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role={label === "" ? undefined : "img"}
      aria-hidden={label === "" ? true : undefined}
      aria-label={label === "" ? undefined : (label ?? `Nova, la mascotte (${moodLabel(mood)})`)}
      className={className}
      style={{ overflow: "visible" }}
    >
      <defs>
        <linearGradient id={`body-${gid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#DDE2FF" />
        </linearGradient>
        <radialGradient id={`glow-${gid}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor={CORAL} stopOpacity={0.6} />
          <stop offset="100%" stopColor={CORAL} stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* ground shadow */}
      <motion.ellipse
        cx={60}
        cy={113}
        rx={24}
        ry={4}
        fill={INK}
        opacity={0.1}
        animate={idle ? { scaleX: [1, 0.86, 1] } : undefined}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformBox: "fill-box", originX: 0.5, originY: 0.5 }}
      />

      <motion.g
        animate={idle ? { y: [0, -4, 0] } : undefined}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        <Extras mood={mood} />

        {/* arms (behind body) */}
        <motion.rect
          x={8}
          y={67}
          width={22}
          height={12}
          rx={6}
          fill={`url(#body-${gid})`}
          stroke={INK}
          strokeWidth={2.5}
          style={{ transformBox: "fill-box", originX: 1, originY: 0.5 }}
          initial={false}
          animate={{ rotate: leftArm }}
          transition={spring}
        />
        <motion.rect
          x={90}
          y={67}
          width={22}
          height={12}
          rx={6}
          fill={`url(#body-${gid})`}
          stroke={INK}
          strokeWidth={2.5}
          style={{ transformBox: "fill-box", originX: 0, originY: 0.5 }}
          initial={false}
          animate={{ rotate: rightArm }}
          transition={spring}
        />

        {/* antenna */}
        <line x1={60} y1={30} x2={60} y2={17} stroke={INK} strokeWidth={3} strokeLinecap="round" />
        {mood === "surprised" || mood === "celebrating" ? (
          <circle cx={60} cy={14} r={11} fill={`url(#glow-${gid})`} />
        ) : null}
        <circle cx={60} cy={14} r={5.5} fill={CORAL} stroke={INK} strokeWidth={2.2} />

        {/* body */}
        <rect x={24} y={28} width={72} height={76} rx={35} fill={`url(#body-${gid})`} stroke={INK} strokeWidth={2.8} />
        {/* side bolts */}
        <circle cx={25.5} cy={60} r={4} fill={PRIMARY} stroke={INK} strokeWidth={2} />
        <circle cx={94.5} cy={60} r={4} fill={PRIMARY} stroke={INK} strokeWidth={2} />
        {/* belly light */}
        <rect x={51} y={88} width={18} height={6} rx={3} fill={PRIMARY} opacity={0.85} />

        {/* face screen */}
        <rect x={34} y={42} width={52} height={38} rx={17} fill={INK} />
        <rect x={38} y={45} width={20} height={5} rx={2.5} fill="#fff" opacity={0.08} />
        <Eyes mood={mood} />
        <Mouth mood={mood} />
        {/* cheeks */}
        <ellipse cx={41} cy={70} rx={3.5} ry={2.2} fill={CORAL} opacity={0.55} />
        <ellipse cx={79} cy={70} rx={3.5} ry={2.2} fill={CORAL} opacity={0.55} />
      </motion.g>
    </svg>
  );
}

function moodLabel(mood: MascotMood) {
  return {
    happy: "contente",
    thinking: "pensive",
    explaining: "explique",
    surprised: "surprise",
    celebrating: "fait la fête",
  }[mood];
}

/** Nova with a speech bubble. */
export function NovaSays({
  mood = "happy",
  line,
  size = 72,
  side = "left",
}: {
  mood?: MascotMood;
  line?: string;
  size?: number;
  side?: "left" | "right";
}) {
  return (
    <div className={`flex items-end gap-3 ${side === "right" ? "flex-row-reverse" : ""}`}>
      <div className="shrink-0">
        <Nova mood={mood} size={size} />
      </div>
      {line ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.35, type: "spring", stiffness: 300, damping: 22 }}
          className={`relative mb-4 rounded-2xl border-2 border-line bg-card px-4 py-3 text-[15px] leading-snug text-ink shadow-soft ${
            side === "left" ? "rounded-bl-md" : "rounded-br-md"
          }`}
        >
          {line}
        </motion.div>
      ) : null}
    </div>
  );
}
