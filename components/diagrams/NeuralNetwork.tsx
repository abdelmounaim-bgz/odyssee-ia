"use client";

import { motion, useReducedMotion } from "motion/react";

const LAYERS = [3, 4, 4, 2];
const W = 360;
const H = 210;
const X0 = 40;
const X1 = 320;
const DURATION = 3.2;

function layerNodes(count: number, li: number) {
  const x = X0 + ((X1 - X0) / (LAYERS.length - 1)) * li;
  const gap = 150 / Math.max(count - 1, 1);
  const top = 95 - ((count - 1) * gap) / 2;
  return Array.from({ length: count }, (_, i) => ({ x, y: top + i * gap }));
}

/** Neural network: input layer, hidden layers, output; the signal flows left to right. */
export function NeuralNetwork() {
  const reduce = useReducedMotion();
  const layers = LAYERS.map((n, li) => layerNodes(n, li));
  const step = 1 / (LAYERS.length + 0.5);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full"
      role="img"
      aria-label="Schéma d'un réseau de neurones : une couche d'entrée, deux couches cachées et une couche de sortie. Le signal circule de gauche à droite, de couche en couche."
    >
      {/* connections */}
      {layers.slice(0, -1).map((layer, li) =>
        layer.flatMap((a, ai) =>
          layers[li + 1].map((b, bi) => (
            <line key={`${li}-${ai}-${bi}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#1D1B33" strokeOpacity={0.12} strokeWidth={1.5} />
          )),
        ),
      )}

      {/* pulses travelling between layers */}
      {!reduce &&
        layers.slice(0, -1).map((layer, li) =>
          layer.map((a, ai) => {
            const b = layers[li + 1][(ai + li) % layers[li + 1].length];
            const t0 = li * step;
            return (
              <motion.circle
                key={`p-${li}-${ai}`}
                r={3.5}
                fill="#FF7A59"
                initial={{ cx: a.x, cy: a.y, opacity: 0 }}
                animate={{ cx: [a.x, a.x, b.x, b.x], cy: [a.y, a.y, b.y, b.y], opacity: [0, 1, 1, 0] }}
                transition={{ duration: DURATION, repeat: Infinity, times: [0, t0, t0 + step, Math.min(1, t0 + step + 0.02)] }}
              />
            );
          }),
        )}

      {/* neurons */}
      {layers.map((layer, li) =>
        layer.map((n, ni) => {
          const isIn = li === 0;
          const isOut = li === LAYERS.length - 1;
          const base = isIn ? "#E8EBFF" : isOut ? "#DDF3E8" : "#FFFFFF";
          const lit = isIn ? "#3B4BDB" : isOut ? "#22A06B" : "#F5B83D";
          const t = li * step;
          return (
            <motion.circle
              key={`n-${li}-${ni}`}
              cx={n.x}
              cy={n.y}
              r={11}
              stroke="#1D1B33"
              strokeWidth={2.2}
              initial={{ fill: base }}
              animate={reduce ? { fill: base } : { fill: [base, base, lit, base, base] }}
              transition={
                reduce
                  ? undefined
                  : { duration: DURATION, repeat: Infinity, times: [0, Math.max(0, t - 0.001), t + 0.04, t + step, 1] }
              }
            />
          );
        }),
      )}

      <g fontSize={11.5} fontWeight={700} fill="#4A4763" textAnchor="middle">
        <text x={X0} y={H - 4}>Entrées</text>
        <text x={(X0 + X1) / 2} y={H - 4}>Couches cachées</text>
        <text x={X1} y={H - 4}>Sortie</text>
      </g>
    </svg>
  );
}
