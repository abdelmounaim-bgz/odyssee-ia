"use client";

import { motion, useReducedMotion } from "motion/react";

const DURATION = 3;

/** Formal neuron (McCulloch & Pitts): inputs → sum → threshold → output. */
export function NeuronFormal() {
  const reduce = useReducedMotion();
  const loop = { duration: DURATION, repeat: Infinity, repeatDelay: 0.6 };

  return (
    <svg
      viewBox="0 0 360 200"
      className="h-auto w-full"
      role="img"
      aria-label="Schéma du neurone formel : deux entrées valant 0 ou 1 sont additionnées ; si la somme atteint le seuil, la sortie vaut 1, sinon 0."
    >
      {/* wires */}
      <g stroke="#1D1B33" strokeOpacity={0.25} strokeWidth={4} strokeLinecap="round">
        <path d="M58 52 L150 92" />
        <path d="M58 148 L150 108" />
        <path d="M190 100 L224 100" />
        <path d="M284 100 L304 100" />
      </g>

      {/* inputs */}
      {[
        { y: 52, label: "Entrée 1" },
        { y: 148, label: "Entrée 2" },
      ].map((inp) => (
        <g key={inp.y}>
          <circle cx={40} cy={inp.y} r={20} fill="#E8EBFF" stroke="#3B4BDB" strokeWidth={3} />
          <text x={40} y={inp.y + 6} textAnchor="middle" fontSize={17} fontWeight={800} fill="#3B4BDB">
            1
          </text>
          <text x={40} y={inp.y + (inp.y < 100 ? -28 : 38)} textAnchor="middle" fontSize={12} fontWeight={700} fill="#4A4763">
            {inp.label}
          </text>
        </g>
      ))}

      {/* sum */}
      <circle cx={170} cy={100} r={22} fill="#fff" stroke="#1D1B33" strokeWidth={3} />
      <text x={170} y={108} textAnchor="middle" fontSize={22} fontWeight={800} fill="#1D1B33">
        Σ
      </text>
      <text x={170} y={142} textAnchor="middle" fontSize={12} fontWeight={700} fill="#4A4763">
        Somme
      </text>

      {/* threshold */}
      <rect x={224} y={78} width={60} height={44} rx={12} fill="#fff" stroke="#1D1B33" strokeWidth={3} />
      <path d="M236 110 L252 110 L252 90 L272 90" stroke="#FF7A59" strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <text x={254} y={142} textAnchor="middle" fontSize={12} fontWeight={700} fill="#4A4763">
        Seuil
      </text>

      {/* output */}
      <motion.circle
        cx={326}
        cy={100}
        r={20}
        stroke="#22A06B"
        strokeWidth={3}
        initial={{ fill: "#DDF3E8" }}
        animate={reduce ? { fill: "#22A06B" } : { fill: ["#DDF3E8", "#DDF3E8", "#22A06B", "#22A06B", "#DDF3E8"] }}
        transition={reduce ? undefined : { ...loop, times: [0, 0.7, 0.75, 0.95, 1] }}
      />
      <text x={326} y={106} textAnchor="middle" fontSize={17} fontWeight={800} fill="#fff">
        1
      </text>
      <text x={326} y={142} textAnchor="middle" fontSize={12} fontWeight={700} fill="#4A4763">
        Sortie
      </text>

      {/* pulses */}
      {!reduce && (
        <>
          {[
            [58, 52, 150, 92],
            [58, 148, 150, 108],
          ].map(([x1, y1, x2, y2], i) => (
            <motion.circle
              key={i}
              r={6}
              fill="#3B4BDB"
              initial={{ cx: x1, cy: y1, opacity: 0 }}
              animate={{ cx: [x1, x2, x2], cy: [y1, y2, y2], opacity: [1, 1, 0] }}
              transition={{ ...loop, times: [0, 0.35, 0.4] }}
            />
          ))}
          <motion.circle
            r={6}
            fill="#FF7A59"
            initial={{ cx: 192, cy: 100, opacity: 0 }}
            animate={{ cx: [192, 192, 304, 304], opacity: [0, 1, 1, 0] }}
            transition={{ ...loop, times: [0, 0.42, 0.7, 0.74] }}
          />
        </>
      )}
    </svg>
  );
}
