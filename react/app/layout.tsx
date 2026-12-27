import "@fontsource-variable/dm-sans";
import "@fontsource-variable/noto-naskh-arabic";
import "@fontsource-variable/source-serif-4";
import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  icons: { icon: "/Emsile/favicon.png", apple: "/Emsile/icons/Icon-192.png" },
  manifest: "/Emsile/manifest.json",
  title: "Emsile · Arapça Sarf",
  description:
    "Arapça sarf dersleri, çekim tabloları, ibare tahlilleri ve alıştırmalar.",
};
export const viewport = { themeColor: "#0a4b3d" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{const theme=localStorage.getItem("emsile:theme");if(theme==="dark"||theme==="sepia")document.documentElement.dataset.theme=theme}catch{}`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
