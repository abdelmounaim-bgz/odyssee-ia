"use client";

import { motion } from "motion/react";

const RINGS = [
  { id: "ia", r: 118, fill: "#E8EBFF", stroke: "#3B4BDB", label: ["IA"], ly: 46 },
  { id: "ml", r: 88, fill: "#D3D9FF", stroke: "#3442C4", label: ["Machine learning"], ly: 74 },
  { id: "dl", r: 58, fill: "#B9C2FF", stroke: "#2C38A6", label: ["Deep learning"], ly: 104 },
  { id: "genai", r: 30, fill: "#FF7A59", stroke: "#D9583A", label: ["IA", "générative"], ly: 137 },
] as const;

const CX = 130;
const CY = 140;

/** IA ⊃ ML ⊃ DL ⊃ GenAI, with Data analysis on the side. `highlight` = ia|ml|dl|genai|data. */
export function NestedCircles({ highlight }: { highlight?: string }) {
  const dim = (id: string) => (highlight && highlight !== id ? 0.35 : 1);

  return (
    <svg viewBox="0 0 360 280" className="h-auto w-full" role="img" aria-label={describe(highlight)}>
      {RINGS.map((ring, i) => (
        <motion.g
          key={ring.id}
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: dim(ring.id) }}
          transition={{ delay: 0.15 + i * 0.12, type: "spring", stiffness: 160, damping: 18 }}
          style={{ originX: `${CX}px`, originY: `${CY}px` }}
        >
          <circle
            cx={CX}
            cy={CY}
            r={ring.r}
            fill={ring.fill}
            stroke={ring.stroke}
            strokeWidth={highlight === ring.id ? 4 : 2}
          />
          {ring.label.map((line, li) => (
            <text
              key={li}
              x={CX}
              y={ring.ly + li * 13}
              textAnchor="middle"
              fontSize={ring.id === "genai" ? 10.5 : ring.id === "ia" ? 15 : 12}
              fontWeight={700}
              fill={ring.id === "genai" ? "#fff" : "#1D1B33"}
              fontFamily="var(--font-dm-sans)"
            >
              {line}
            </text>
          ))}
        </motion.g>
      ))}

      {/* Data analysis, on the side, overlapping AI a little */}
      <motion.g
        initial={{ x: 30, opacity: 0 }}
        animate={{ x: 0, opacity: dim("data") }}
        transition={{ delay: 0.7, type: "spring", stiffness: 160, damping: 20 }}
      >
        <circle
          cx={298}
          cy={150}
          r={54}
          fill="#DDF3E8"
          fillOpacity={0.85}
          stroke="#22A06B"
          strokeWidth={highlight === "data" ? 4 : 2}
          strokeDasharray="6 5"
        />
        <text x={306} y={140} textAnchor="middle" fontSize={20}>
          📊
        </text>
        <text x={306} y={162} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="#167A50">
          Analyse
        </text>
        <text x={306} y={176} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="#167A50">
          de données
        </text>
      </motion.g>

      {highlight && highlight !== "data" && (
        <motion.circle
          cx={CX}
          cy={CY}
          r={RINGS.find((r) => r.id === highlight)?.r ?? 0}
          fill="none"
          stroke="#FF7A59"
          strokeWidth={3}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.9, 0] }}
          transition={{ delay: 0.9, duration: 1.6, repeat: Infinity, repeatDelay: 0.6 }}
        />
      )}
    </svg>
  );
}

function describe(h?: string) {
  const base =
    "Schéma de cercles imbriqués : l'intelligence artificielle contient le machine learning, qui contient le deep learning, qui contient l'IA générative. L'analyse de données est à côté.";
  const names: Record<string, string> = {
    ia: "l'intelligence artificielle",
    ml: "le machine learning",
    dl: "le deep learning",
    genai: "l'IA générative",
    data: "l'analyse de données",
  };
  return h && names[h] ? `${base} Mis en avant : ${names[h]}.` : base;
}
