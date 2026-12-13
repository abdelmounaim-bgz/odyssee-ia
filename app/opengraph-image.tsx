import { ImageResponse } from "next/og";
import { NOVA_ICON_SVG } from "@/lib/nova-icon";

export const alt = "L'Odyssée de l'IA : comprendre l'IA et la data en remontant le temps";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const ERAS = [
  { label: "1943", color: "#8B6B4A" },
  { label: "1980", color: "#A0522D" },
  { label: "2000", color: "#2B6CB0" },
  { label: "2012", color: "#6B46C1" },
  { label: "Aujourd'hui", color: "#FF7A59" },
];

export default async function OpengraphImage() {
  const nova = Buffer.from(NOVA_ICON_SVG).toString("base64");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#FAF7F2",
          padding: "64px 72px",
          color: "#1D1B33",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <img src={`data:image/svg+xml;base64,${nova}`} width={132} height={132} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 30, fontWeight: 700, color: "#3B4BDB", letterSpacing: 2 }}>DE 1943 À AUJOURD&apos;HUI</div>
            <div style={{ fontSize: 76, fontWeight: 800, letterSpacing: -2 }}>L&apos;Odyssée de l&apos;IA</div>
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 40, lineHeight: 1.3, maxWidth: 980, color: "#4A4763" }}>
          Comprendre l&apos;IA et la data en remontant le temps. Des leçons courtes et interactives pour les chef·fes de
          projet, sans une ligne de code.
        </div>
        <div style={{ display: "flex", gap: 14 }}>
          {ERAS.map((e) => (
            <div
              key={e.label}
              style={{
                display: "flex",
                padding: "12px 24px",
                borderRadius: 999,
                background: e.color,
                color: "white",
                fontSize: 28,
                fontWeight: 700,
              }}
            >
              {e.label}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
