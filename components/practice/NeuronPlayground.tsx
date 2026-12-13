"use client";

import { InlineMarkdown } from "@/components/ui/Markdown";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { NeuronPlayground as NeuronPlaygroundData } from "@/content/schema";
import { Button } from "@/components/ui/Button";
import { Feedback } from "@/components/ui/Feedback";
import { CheckIcon, CloseIcon } from "@/components/ui/Icons";
import { feedback as sfx, haptic, playSound } from "@/lib/sound";
import type { PracticeProps } from "./types";

type Challenge = NeuronPlaygroundData["challenges"][number];
type Bit = 0 | 1;

const fmt = (n: number) => (Math.round(n * 100) / 100).toLocaleString("fr-FR");
const round = (n: number) => Math.round(n * 1000) / 1000;

interface Params {
  w1: number;
  w2: number;
  t: number;
}

function fire(p: Params, x1: Bit, x2: Bit): { sum: number; out: Bit } {
  const sum = round(x1 * p.w1 + x2 * p.w2);
  return { sum, out: sum >= p.t ? 1 : 0 };
}

function matches(p: Params, ch: Challenge) {
  return ch.truthTable.filter(([a, b, expected]) => fire(p, a, b).out === expected).length;
}

function defaults(practice: NeuronPlaygroundData): Params {
  const clamp = (v: number, [lo, hi]: [number, number]) => Math.min(hi, Math.max(lo, v));
  return { w1: clamp(0, practice.weightRange), w2: clamp(0, practice.weightRange), t: clamp(1, practice.thresholdRange) };
}

export function NeuronPlayground({ practice, accent, onSolved, onProgress }: PracticeProps<NeuronPlaygroundData>) {
  const [index, setIndex] = useState(0);
  const [params, setParams] = useState<Params>(() => defaults(practice));
  const [inputs, setInputs] = useState<[Bit, Bit]>([1, 1]);
  const [attempts, setAttempts] = useState(0);
  const [status, setStatus] = useState<"playing" | "solved" | "revealed">("playing");
  const [lastCheck, setLastCheck] = useState<number | null>(null);

  const challenge = practice.challenges[index];
  const labels = challenge.inputLabels ?? practice.inputLabels ?? ["Entrée 1", "Entrée 2"];
  const total = practice.challenges.length;
  const isLast = index === total - 1;
  const { sum, out } = fire(params, inputs[0], inputs[1]);
  const matched = matches(params, challenge);
  const rows = challenge.truthTable.length;

  const update = (patch: Partial<Params>) => {
    if (status !== "playing") return;
    const next = { ...params, ...patch };
    setParams(next);
    setLastCheck(null);
    const before = fire(params, inputs[0], inputs[1]).out;
    const after = fire(next, inputs[0], inputs[1]).out;
    if (!before && after) playSound("zap");
    else playSound("tick");
    if (!challenge.impossible && matches(next, challenge) === rows) {
      window.setTimeout(() => {
        playSound("solved");
        haptic("success");
      }, 200);
      setStatus("solved");
      onProgress?.((index + 1) / total);
    }
  };

  const verify = () => {
    const n = attempts + 1;
    setAttempts(n);
    setLastCheck(matched);
    sfx.wrong();
    if (challenge.impossible && n >= 3) reveal();
  };

  const reveal = () => {
    playSound("unlock");
    setStatus("revealed");
    onProgress?.((index + 1) / total);
  };

  const nextChallenge = () => {
    if (isLast) {
      onSolved();
      return;
    }
    setIndex(index + 1);
    setParams(defaults(practice));
    setInputs([1, 1]);
    setAttempts(0);
    setStatus("playing");
    setLastCheck(null);
  };

  const done = status !== "playing";

  return (
    <div className="space-y-4">
      {/* Challenge tabs */}
      <ol className="flex gap-1.5" aria-label="Défis">
        {practice.challenges.map((c, i) => (
          <li
            key={c.id}
            className="h-2 flex-1 rounded-full"
            style={{ background: i < index || (i === index && done) ? accent : i === index ? `color-mix(in srgb, ${accent} 35%, white)` : "var(--color-line)" }}
            aria-current={i === index ? "step" : undefined}
          >
            <span className="sr-only">
              {c.name} {i < index ? "(terminé)" : i === index ? "(en cours)" : ""}
            </span>
          </li>
        ))}
      </ol>

      <div className="rounded-2xl bg-card p-4 shadow-soft">
        <p className="text-xs font-bold uppercase tracking-wider" style={{ color: accent }}>
          Défi {index + 1} / {total}
        </p>
        <h3 className="mt-0.5 text-lg font-extrabold">{challenge.name}</h3>
        <p className="mt-1 text-[15px] leading-relaxed text-ink-soft"><InlineMarkdown text={challenge.story} /></p>
      </div>

      {/* Neuron diagram */}
      <NeuronDiagram params={params} inputs={inputs} sum={sum} out={out} labels={labels} accent={accent} onToggle={(i) => {
        const next: [Bit, Bit] = [...inputs];
        next[i] = next[i] ? 0 : 1;
        playSound(!out && fire(params, next[0], next[1]).out ? "zap" : "tap");
        setInputs(next);
      }} />

      {/* Live calculation in plain French */}
      <p className="rounded-2xl bg-paper-deep px-4 py-3 text-center text-[15px] font-semibold tabular-nums" aria-live="polite">
        {fmt(inputs[0])} × {fmt(params.w1)} + {fmt(inputs[1])} × {fmt(params.w2)} = {fmt(sum)} {sum >= params.t ? "≥" : "<"} {fmt(params.t)}{" "}
        <span className={out ? "text-success-dark" : "text-ink-soft"}>
          → le neurone {out ? "s'allume" : "reste éteint"}
        </span>
      </p>

      {/* Sliders */}
      <div className="grid gap-3 rounded-2xl bg-card p-4 shadow-soft">
        <Slider label={`Poids 1 (${labels[0]})`} value={params.w1} range={practice.weightRange} step={practice.step} disabled={done} color={accent} onChange={(v) => update({ w1: v })} />
        <Slider label={`Poids 2 (${labels[1]})`} value={params.w2} range={practice.weightRange} step={practice.step} disabled={done} color={accent} onChange={(v) => update({ w2: v })} />
        <Slider label="Seuil" value={params.t} range={practice.thresholdRange} step={practice.step} disabled={done} color="var(--color-coral)" onChange={(v) => update({ t: v })} />
      </div>

      {/* Truth table */}
      <div className="overflow-hidden rounded-2xl border border-line bg-card shadow-soft">
        <table className="w-full text-center text-[14px]">
          <caption className="sr-only">Table de vérité du défi : {matched} ligne(s) sur {rows} correcte(s)</caption>
          <thead className="bg-paper-deep text-[12px] font-bold uppercase tracking-wide text-muted-ink">
            <tr>
              <th className="px-2 py-2 font-bold">{labels[0]}</th>
              <th className="px-2 py-2 font-bold">{labels[1]}</th>
              <th className="px-2 py-2 font-bold">Attendu</th>
              <th className="px-2 py-2 font-bold">Neurone</th>
              <th className="px-2 py-2"><span className="sr-only">Résultat</span></th>
            </tr>
          </thead>
          <tbody>
            {challenge.truthTable.map(([a, b, expected], ri) => {
              const got = fire(params, a, b).out;
              const ok = got === expected;
              const isCurrent = inputs[0] === a && inputs[1] === b;
              return (
                <tr
                  key={ri}
                  className="cursor-pointer border-t border-line transition-colors"
                  style={{ background: isCurrent ? `color-mix(in srgb, ${accent} 8%, white)` : undefined }}
                  onClick={() => {
                    playSound(!out && fire(params, a, b).out ? "zap" : "tap");
                    setInputs([a, b]);
                  }}
                >
                  <td className="py-2 font-semibold">{a}</td>
                  <td className="py-2 font-semibold">{b}</td>
                  <td className="py-2 font-semibold">{expected}</td>
                  <td className="py-2 font-semibold">{got}</td>
                  <td className="py-2">
                    <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-white ${ok ? "bg-success" : "bg-error"}`}>
                      {ok ? <CheckIcon size={14} strokeWidth={3} /> : <CloseIcon size={12} strokeWidth={3} />}
                    </span>
                    <span className="sr-only">{ok ? "correct" : "incorrect"}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <AnimatePresence mode="wait">
        {status === "solved" && (
          <Feedback key="solved" correct title="Défi réussi !" action={
            <Button block onClick={nextChallenge} variant="success">{isLast ? "Terminer" : "Défi suivant"}</Button>
          }>
            Toutes les lignes sont vertes : ton neurone se comporte exactement comme prévu.
          </Feedback>
        )}
        {status === "revealed" && (
          <Feedback key="revealed" correct title="C'était impossible !" action={
            <Button block onClick={nextChallenge}>{isLast ? "Terminer" : "Défi suivant"}</Button>
          }>
            <InlineMarkdown text={challenge.impossibleReveal ?? ""} />
          </Feedback>
        )}
        {status === "playing" && lastCheck !== null && (
          <Feedback key={`check-${attempts}`} correct={false} title={`${lastCheck} ligne${lastCheck > 1 ? "s" : ""} sur ${rows} correcte${lastCheck > 1 ? "s" : ""}`}>
            <span className="font-semibold">Indice :</span> <InlineMarkdown text={challenge.hint} />
            {challenge.impossible && attempts < 3 && (
              <span className="mt-1 block text-sm text-ink-soft">Essai {attempts} sur 3.</span>
            )}
          </Feedback>
        )}
      </AnimatePresence>

      {status === "playing" && (
        <div className="flex flex-col gap-2">
          <Button silent block size="lg" onClick={verify} colors={{ face: accent, edge: `color-mix(in srgb, ${accent} 65%, #1D1B33)` }}>
            Vérifier
          </Button>
          {challenge.impossible && (
            <Button block variant="ghost" onClick={reveal}>
              Je donne ma langue au chat
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function Slider({
  label,
  value,
  range,
  step,
  disabled,
  color,
  onChange,
}: {
  label: string;
  value: number;
  range: [number, number];
  step: number;
  disabled: boolean;
  color: string;
  onChange: (v: number) => void;
}) {
  const pct = ((value - range[0]) / (range[1] - range[0])) * 100;
  return (
    <label className="block">
      <span className="flex items-center justify-between text-sm font-semibold">
        <span className="truncate pr-2 text-ink-soft">{label}</span>
        <span className="rounded-lg bg-paper-deep px-2 py-0.5 font-display font-extrabold tabular-nums" style={{ color: value < 0 ? "var(--color-error-dark)" : "var(--color-ink)" }}>
          {fmt(value)}
        </span>
      </span>
      <input
        type="range"
        className="range"
        min={range[0]}
        max={range[1]}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(round(Number(e.target.value)))}
        style={{
          ["--thumb" as string]: color,
          ["--track" as string]: `linear-gradient(to right, ${color} ${pct}%, var(--color-line) ${pct}%)`,
        }}
      />
    </label>
  );
}

function NeuronDiagram({
  params,
  inputs,
  sum,
  out,
  labels,
  accent,
  onToggle,
}: {
  params: Params;
  inputs: [Bit, Bit];
  sum: number;
  out: Bit;
  labels: [string, string];
  accent: string;
  onToggle: (i: 0 | 1) => void;
}) {
  const wireColor = (w: number) => (w < 0 ? "#E5484D" : w > 0 ? accent : "#C9C5D2");
  const wireWidth = (w: number) => 2 + Math.abs(w) * 3;

  return (
    <div className="relative rounded-2xl bg-card p-3 shadow-soft">
      <svg viewBox="0 0 340 170" className="h-auto w-full" aria-hidden>
        {/* wires */}
        {[
          { y: 42, w: params.w1, on: inputs[0] },
          { y: 128, w: params.w2, on: inputs[1] },
        ].map((wire, i) => (
          <g key={i}>
            <path d={`M78 ${wire.y} Q140 ${wire.y} 170 85`} fill="none" stroke={wireColor(wire.w)} strokeWidth={wireWidth(wire.w)} strokeLinecap="round" opacity={wire.on ? 1 : 0.35} />
            <text x={128} y={wire.y + (i === 0 ? -8 : 20)} textAnchor="middle" fontSize={12} fontWeight={800} fill={wireColor(wire.w)}>
              × {fmt(wire.w)}
            </text>
            {wire.on && wire.w !== 0 ? (
              <motion.circle
                r={4.5}
                fill={wireColor(wire.w)}
                initial={{ cx: 78, cy: wire.y }}
                animate={{ cx: [78, 140, 170], cy: [wire.y, wire.y + (85 - wire.y) * 0.35, 85] }}
                transition={{ duration: 1.1, repeat: Infinity, ease: "easeIn" }}
              />
            ) : null}
          </g>
        ))}
        <path d="M232 85 L268 85" stroke={out ? "#F5B83D" : "#C9C5D2"} strokeWidth={5} strokeLinecap="round" />

        {/* neuron */}
        <motion.circle
          cx={200}
          cy={85}
          r={34}
          strokeWidth={4}
          animate={{ fill: out ? "#FFF4DA" : "#FFFFFF", stroke: out ? "#F5B83D" : "#1D1B33" }}
        />
        <text x={200} y={80} textAnchor="middle" fontSize={15} fontWeight={800} fill="#1D1B33">
          Σ = {fmt(sum)}
        </text>
        <text x={200} y={99} textAnchor="middle" fontSize={11} fontWeight={700} fill="#66637A">
          seuil {fmt(params.t)}
        </text>

        {/* output bulb */}
        <motion.circle
          cx={296}
          cy={85}
          r={26}
          animate={{ fill: out ? "#F5B83D" : "#E6E2DA", scale: out ? 1.06 : 1 }}
          style={{ transformBox: "fill-box", originX: 0.5, originY: 0.5 }}
          transition={{ type: "spring", stiffness: 300, damping: 14 }}
        />
        {out ? (
          <motion.circle
            key={`flash-${params.w1}-${params.w2}-${params.t}-${inputs.join("")}`}
            cx={296}
            cy={85}
            fill="#F5B83D"
            initial={{ r: 26, opacity: 0.6 }}
            animate={{ r: [26, 52, 38], opacity: [0.6, 0, 0.18] }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        ) : null}
        <text x={296} y={91} textAnchor="middle" fontSize={18} fontWeight={800} fill={out ? "#fff" : "#8A8799"}>
          {out}
        </text>
      </svg>

      {/* input toggles (HTML, for keyboard access) */}
      {[0, 1].map((i) => (
        <button
          key={i}
          type="button"
          onClick={() => onToggle(i as 0 | 1)}
          aria-pressed={inputs[i] === 1}
          aria-label={`${labels[i]} : ${inputs[i] ? "activée (1)" : "désactivée (0)"}. Touche pour changer.`}
          className="absolute flex h-[17%] min-h-11 w-[20%] min-w-11 -translate-y-1/2 items-center justify-center rounded-2xl border-2 font-display text-lg font-extrabold transition"
          style={{
            left: "3%",
            top: i === 0 ? "26.5%" : "77%",
            background: inputs[i] ? accent : "#fff",
            color: inputs[i] ? "#fff" : "var(--color-muted-ink)",
            borderColor: inputs[i] ? accent : "var(--color-line)",
          }}
        >
          {inputs[i]}
        </button>
      ))}
      <p className="mt-1 text-center text-xs text-muted-ink">Touche les entrées pour les allumer (1) ou les éteindre (0).</p>
    </div>
  );
}
