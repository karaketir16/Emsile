import "@fontsource-variable/dm-sans";
import "@fontsource-variable/noto-naskh-arabic";
import "@fontsource-variable/source-serif-4";
import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "Emsile · Arapça Sarf",
  description:
    "Arapça sarf dersleri, çekim tabloları, ibare tahlilleri ve alıştırmalar.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
