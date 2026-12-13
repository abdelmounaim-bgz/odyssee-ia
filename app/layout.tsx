import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000",
  ),
  title: {
    default: "L'Odyssée de l'IA",
    template: "%s · L'Odyssée de l'IA",
  },
  description:
    "Comprendre l'IA et la data en remontant le temps, de 1943 à aujourd'hui. Des leçons courtes et interactives pour les chef·fes de projet, sans une ligne de code.",
  applicationName: "L'Odyssée de l'IA",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "L'Odyssée de l'IA",
    title: "L'Odyssée de l'IA",
    description:
      "Comprendre l'IA et la data en remontant le temps, de 1943 à aujourd'hui. Sans une ligne de code.",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#FAF7F2",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${bricolage.variable} ${dmSans.variable} h-full`}>
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
