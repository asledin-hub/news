import type { Metadata } from "next";
import { Cairo, Inter, Newsreader } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { LocaleProvider } from "@/components/locale-provider";
import { DEFAULT_LOCALE } from "@/lib/i18n";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-newsreader", display: "swap", style: ["normal", "italic"] });
const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-cairo", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Newsroom — Your daily briefing", template: "%s · Newsroom" },
  description: "A calm newsroom dashboard for following the stories that matter.",
};

const themeScript = `(function(){try{if(localStorage.getItem("newsroom-theme")==="dark"){document.documentElement.classList.add("dark")}}catch(e){}})();`;
const localeScript = `(function(){try{var l=localStorage.getItem("newsroom-locale"); if(l==="ar"){document.documentElement.lang="ar";document.documentElement.dir="rtl";} else if(l==="fr"){document.documentElement.lang="fr";document.documentElement.dir="ltr";}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={DEFAULT_LOCALE} dir="ltr" suppressHydrationWarning className={`${inter.variable} ${newsreader.variable} ${cairo.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: localeScript }} />
      </head>
      <body className="min-h-screen bg-canvas font-sans text-ink antialiased">
        <LocaleProvider locale={DEFAULT_LOCALE}>
          <Providers>{children}</Providers>
        </LocaleProvider>
      </body>
    </html>
  );
}
