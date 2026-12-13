import { notFound } from "next/navigation";
import { DesignShowcase } from "./DesignShowcase";

export const metadata = { title: "Design system", robots: { index: false } };

/** Dev-only page to review the design system. Hidden in production. */
export default function DesignPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <DesignShowcase />;
}
