import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter/opsz.css";
import { Header } from "@/components/header";
import { Notice } from "@/components/notice";
import { themeScript } from "@/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Trilha AI Engineer", template: "%s · Trilha AI Engineer" },
  description: "Sete meses de estudo, do Python ao primeiro agente, em forma de árvore.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfbfd" },
    { media: "(prefers-color-scheme: dark)", color: "#131315" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a href="#conteudo" className="skip">Pular para o conteúdo</a>
        <Header />
        {children}
        <Notice />
      </body>
    </html>
  );
}
