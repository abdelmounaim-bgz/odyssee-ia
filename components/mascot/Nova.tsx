"use client";

import { InlineMarkdown } from "@/components/ui/Markdown";
import { motion } from "motion/react";
import { useEffect, useId } from "react";
import type { MascotMood } from "@/content/schema";
import { speak, stopSpeaking, useIsSpeaking, useVoiceAvailable, useVoiceState } from "@/lib/voice";

/** Content moods + "sad", used by the app itself (quiz reactions). */
export type NovaMood = MascotMood | "sad";

interface NovaProps {
  mood?: NovaMood;
  size?: number;
  idle?: boolean;
  className?: string;
  label?: string;
  /** Animated talking mouth. */
  speaking?: boolean;
}

const INK = "#1D1B33";
const EYE = "#7FE3FF";
const CORAL = "#FF7A59";
const PRIMARY = "#3B4BDB";

/** Arm rotation (deg) per mood: [left, right]. 0 = horizontal, pointing outwards. */
const ARMS: Record<NovaMood, [number, number]> = {
  sad: [-58, 58],
  happy: [-28, 28],
  thinking: [-30, -70],
  explaining: [55, 25],
  surprised: [35, -35],
  celebrating: [62, -62],
};

function Eyes({ mood }: { mood: NovaMood }) {
  if (mood === "celebrating") {
    return (
      <g stroke={EYE} strokeWidth={3.4} strokeLinecap="round" fill="none">
        <path d="M43 60 Q49 52 55 60" />
        <path d="M65 60 Q71 52 77 60" />
      </g>
    );
  }
  const r = mood === "surprised" ? 6.5 : mood === "sad" ? 4.6 : 5.2;
  const dx = mood === "thinking" ? 2.5 : 0;
  const dy = mood === "thinking" ? -2.5 : mood === "sad" ? 2 : 0;
  return (
    <>
    {mood === "sad" && (
      <g stroke={EYE} strokeWidth={2.4} strokeLinecap="round">
        <path d="M43 51 L54 54" />
        <path d="M77 51 L66 54" />
      </g>
    )}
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
    </>
  );
}

function Mouth({ mood, speaking }: { mood: NovaMood; speaking?: boolean }) {
  if (speaking) {
    return (
      <motion.ellipse
        cx={60}
        cy={70}
        rx={5}
        fill={EYE}
        initial={{ ry: 1.5 }}
        animate={{ ry: [1.5, 4.8, 2.2, 5.2, 1.8, 4, 1.5] }}
        transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
      />
    );
  }
  switch (mood) {
    case "sad":
      return <path d="M53 73 Q60 66.5 67 73" stroke={EYE} strokeWidth={3} strokeLinecap="round" fill="none" />;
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

function Extras({ mood }: { mood: NovaMood }) {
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

export function Nova({ mood = "happy", size = 96, idle = true, className, label, speaking }: NovaProps) {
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
        <Mouth mood={mood} speaking={speaking} />
        {/* cheeks */}
        <ellipse cx={41} cy={70} rx={3.5} ry={2.2} fill={CORAL} opacity={0.55} />
        <ellipse cx={79} cy={70} rx={3.5} ry={2.2} fill={CORAL} opacity={0.55} />
      </motion.g>
    </svg>
  );
}

function moodLabel(mood: NovaMood) {
  return {
    sad: "déçue",
    happy: "contente",
    thinking: "pensive",
    explaining: "explique",
    surprised: "surprise",
    celebrating: "fait la fête",
  }[mood];
}

/**
 * Nova with a speech bubble. With a `voiceId`, Nova reads her line aloud when it appears
 * (if "Voix de Nova" is on) and a replay button is shown.
 */
export function NovaSays({
  mood = "happy",
  line,
  size = 72,
  side = "left",
  voiceId,
  autoSpeak = true,
}: {
  mood?: NovaMood;
  line?: string;
  size?: number;
  side?: "left" | "right";
  voiceId?: string;
  autoSpeak?: boolean;
}) {
  const speaking = useIsSpeaking(voiceId);
  const canSpeak = useVoiceAvailable();

  useEffect(() => {
    if (!voiceId || !line || !autoSpeak) return;
    const t = window.setTimeout(() => speak(voiceId, line, { auto: true }), 450);
    return () => {
      window.clearTimeout(t);
      if (useVoiceState.getState().speakingId === voiceId) stopSpeaking();
    };
  }, [voiceId, line, autoSpeak]);

  return (
    <div className={`flex items-end gap-3 ${side === "right" ? "flex-row-reverse" : ""}`}>
      <div className="shrink-0">
        <Nova mood={mood} size={size} speaking={speaking} />
      </div>
      {line ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.35, type: "spring", stiffness: 300, damping: 22 }}
          className={`relative mb-4 rounded-2xl border-2 bg-card px-4 py-3 text-[15px] leading-snug text-ink shadow-soft transition-colors ${
            side === "left" ? "rounded-bl-md" : "rounded-br-md"
          } ${speaking ? "border-primary/40" : "border-line"}`}
        >
          <InlineMarkdown text={line} />
          {voiceId && canSpeak && (
            <button
              type="button"
              onClick={() => (speaking ? stopSpeaking() : speak(voiceId, line))}
              aria-label={speaking ? "Arrêter Nova" : "Réécouter Nova"}
              className="ml-1.5 inline-flex h-6 w-6 translate-y-[3px] items-center justify-center rounded-full text-primary transition hover:bg-primary-soft"
            >
              <SpeakerIcon active={speaking} />
            </button>
          )}
        </motion.div>
      ) : null}
    </div>
  );
}

export function SpeakerIcon({ active, size = 16 }: { active?: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" fillOpacity={0.15} />
      {active ? (
        <>
          <motion.path d="M15.5 9a4 4 0 010 6" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 0.9, repeat: Infinity }} />
          <motion.path d="M18 6.5a7.5 7.5 0 010 11" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 0.9, repeat: Infinity, delay: 0.2 }} />
        </>
      ) : (
        <>
          <path d="M15.5 9a4 4 0 010 6" />
          <path d="M18 6.5a7.5 7.5 0 010 11" />
        </>
      )}
    </svg>
  );
}
