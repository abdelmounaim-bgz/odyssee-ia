"use client";

import { motion, useReducedMotion } from "motion/react";

/** The imitation game: a judge chats through a wall with A and B, one human, one machine. */
export function TuringTest() {
  const reduce = useReducedMotion();
  const loop = { duration: 4, repeat: Infinity, repeatDelay: 0.3 };

  return (
    <svg
      viewBox="0 0 360 210"
      className="h-auto w-full"
      role="img"
      aria-label="Schéma du test de Turing : un juge échange des messages écrits, à travers un mur, avec A et B. L'un est un humain, l'autre une machine. Le juge doit deviner qui est qui."
    >
      {/* judge */}
      <circle cx={62} cy={100} r={40} fill="#F3EADF" stroke="#8B6B4A" strokeWidth={3} />
      <text x={62} y={114} textAnchor="middle" fontSize={40}>
        🧑‍⚖️
      </text>
      <text x={62} y={166} textAnchor="middle" fontSize={13} fontWeight={800} fill="#5B4632">
        Le juge
      </text>

      {/* wall */}
      <g>
        <rect x={160} y={14} width={30} height={176} rx={6} fill="#C9A57E" stroke="#8B6B4A" strokeWidth={3} />
        {[34, 62, 90, 118, 146, 174].map((y) => (
          <line key={y} x1={160} x2={190} y1={y} y2={y} stroke="#8B6B4A" strokeWidth={2} opacity={0.6} />
        ))}
        {[20, 48, 76, 104, 132, 160].map((y, i) => (
          <line key={y} x1={i % 2 ? 170 : 180} x2={i % 2 ? 170 : 180} y1={y} y2={y + 14} stroke="#8B6B4A" strokeWidth={2} opacity={0.6} />
        ))}
      </g>

      {/* A and B */}
      {[
        { y: 58, label: "A", emoji: "🧑" },
        { y: 148, label: "B", emoji: "🤖" },
      ].map((p) => (
        <g key={p.label}>
          <circle cx={290} cy={p.y} r={32} fill="#fff" stroke="#1D1B33" strokeWidth={3} />
          <text x={290} y={p.y + 11} textAnchor="middle" fontSize={30} opacity={0.18}>
            {p.emoji}
          </text>
          <text x={290} y={p.y + 9} textAnchor="middle" fontSize={26} fontWeight={800} fill="#1D1B33">
            {p.label} ?
          </text>
        </g>
      ))}

      {/* messages */}
      {!reduce && (
        <>
          <motion.g
            initial={{ x: 0, y: 0, opacity: 0 }}
            animate={{ x: [0, 150, 150], y: [0, -40, -40], opacity: [0, 1, 1, 0] }}
            transition={{ ...loop, times: [0, 0.1, 0.4, 0.45] }}
          >
            <Bubble x={100} y={92} fill="#3B4BDB" />
          </motion.g>
          <motion.g
            initial={{ x: 0, y: 0, opacity: 0 }}
            animate={{ x: [0, 0, -150, -150], y: [0, 0, 40, 40], opacity: [0, 0, 1, 0] }}
            transition={{ ...loop, times: [0, 0.5, 0.85, 0.9] }}
          >
            <Bubble x={250} y={132} fill="#FF7A59" />
          </motion.g>
        </>
      )}
      {reduce && (
        <>
          <Bubble x={110} y={70} fill="#3B4BDB" />
          <Bubble x={210} y={120} fill="#FF7A59" />
        </>
      )}
    </svg>
  );
}

function Bubble({ x, y, fill }: { x: number; y: number; fill: string }) {
  return (
    <g>
      <rect x={x} y={y} width={30} height={20} rx={8} fill={fill} />
      <circle cx={x + 8} cy={y + 10} r={2} fill="#fff" />
      <circle cx={x + 15} cy={y + 10} r={2} fill="#fff" />
      <circle cx={x + 22} cy={y + 10} r={2} fill="#fff" />
    </g>
  );
}
