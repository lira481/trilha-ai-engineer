import type { Metadata } from "next";
import { PrivatePage } from "@/components/page";

export const metadata: Metadata = { title: "Investimento", robots: { index: false } };

export default function Page() {
  return <PrivatePage name="investment" title="Investimento" />;
}
