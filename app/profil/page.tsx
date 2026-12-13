import type { Metadata } from "next";
import { ProfileScreen } from "@/components/profile/ProfileScreen";
import { getCourse } from "@/lib/content";

export const metadata: Metadata = { title: "Mon profil" };

export default function ProfilePage() {
  return <ProfileScreen course={getCourse()} />;
}
