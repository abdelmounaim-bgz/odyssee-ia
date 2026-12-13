"use client";

import { motion, useReducedMotion } from "motion/react";

const DENDRITES = [
  "M18 30 Q60 40 96 78",
  "M10 92 Q55 90 92 92",
  "M22 158 Q62 140 96 106",
];
const DENDRITE_STARTS = [
  [18, 30],
  [10, 92],
  [22, 158],
];
const SOMA = { x: 122, y: 92 };
const DURATION = 3.2;

/** Biological neuron: signals flow in through dendrites, the cell fires, the signal travels the axon. */
export function NeuronBio() {
  const reduce = useReducedMotion();
  const loop = reduce ? undefined : { duration: DURATION, repeat: Infinity, repeatDelay: 0.4 };

  return (
    <svg
      viewBox="0 0 360 200"
      className="h-auto w-full"
      role="img"
      aria-label="Schéma d'un neurone biologique : les dendrites reçoivent des signaux, le corps cellulaire les additionne et, au-delà d'un seuil, envoie un signal le long de l'axone."
    >
      {/* dendrites */}
      <g stroke="#8B6B4A" strokeWidth={5} strokeLinecap="round" fill="none">
        {DENDRITES.map((d) => (
          <path key={d} d={d} />
        ))}
        <path d="M40 34 L34 16" />
        <path d="M30 92 L20 76" />
        <path d="M44 150 L40 172" />
      </g>

      {/* axon with myelin */}
      <path d="M150 92 L300 92" stroke="#8B6B4A" strokeWidth={5} strokeLinecap="round" />
      {[168, 206, 244].map((x) => (
        <rect key={x} x={x} y={83} width={30} height={18} rx={9} fill="#F3EADF" stroke="#8B6B4A" strokeWidth={2.5} />
      ))}
      {/* terminals */}
      <g stroke="#8B6B4A" strokeWidth={4} strokeLinecap="round" fill="none">
        <path d="M300 92 Q318 70 336 62" />
        <path d="M300 92 L340 92" />
        <path d="M300 92 Q318 114 336 122" />
      </g>
      {[
        [336, 62],
        [340, 92],
        [336, 122],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={5} fill="#8B6B4A" />
      ))}

      {/* soma */}
      <motion.circle
        cx={SOMA.x}
        cy={SOMA.y}
        r={30}
        fill="#F3EADF"
        stroke="#8B6B4A"
        strokeWidth={4}
        animate={reduce ? undefined : { fill: ["#F3EADF", "#F3EADF", "#FFD39B", "#F3EADF"] }}
        transition={loop ? { ...loop, times: [0, 0.38, 0.48, 0.62] } : undefined}
      />
      <circle cx={SOMA.x} cy={SOMA.y} r={11} fill="#C9A57E" />

      {/* incoming signals */}
      {!reduce &&
        DENDRITE_STARTS.map(([x, y], i) => (
          <motion.circle
            key={i}
            r={6}
            fill="#FF7A59"
            initial={{ cx: x, cy: y, opacity: 0 }}
            animate={{ cx: [x, SOMA.x - 20, SOMA.x - 20], cy: [y, SOMA.y, SOMA.y], opacity: [1, 1, 0] }}
            transition={{ ...loop!, times: [0, 0.36, 0.4] }}
          />
        ))}
      {/* outgoing signal */}
      {!reduce && (
        <motion.circle
          r={7}
          fill="#FF7A59"
          initial={{ cx: 150, cy: 92, opacity: 0 }}
          animate={{ cx: [150, 150, 336], opacity: [0, 1, 1, 0] }}
          transition={{ ...loop!, times: [0, 0.46, 0.9, 1] }}
        />
      )}

      <g fontSize={12} fontWeight={700} fill="#5B4632">
        <text x={8} y={192}>Dendrites (entrées)</text>
        <text x={92} y={142}>Corps</text>
        <text x={220} y={128} textAnchor="middle">Axone (sortie)</text>
      </g>
    </svg>
  );
}
