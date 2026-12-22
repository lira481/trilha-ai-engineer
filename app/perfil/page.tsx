import type { Metadata } from "next";
import { PrivatePage } from "@/components/page";

export const metadata: Metadata = { title: "Perfil", robots: { index: false } };

export default function Page() {
  return <PrivatePage name="profile" title="Perfil" />;
}
