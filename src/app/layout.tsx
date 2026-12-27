import type { Metadata } from "next";
import {
  Cinzel,
  Cormorant_Garamond,
  Instrument_Serif,
  Inter,
  JetBrains_Mono,
  Pinyon_Script,
  Playfair_Display,
  Syne,
} from "next/font/google";
import RouteLoader from "@/components/InfinityLoader/RouteLoader";
import {
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["italic", "normal"],
  weight: ["400", "600"],
  variable: "--font-poster-playfair",
  display: "swap",
  preload: false,
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  style: ["italic", "normal"],
  weight: ["400", "600"],
  variable: "--font-poster-cormorant",
  display: "swap",
  preload: false,
});

const instrument = Instrument_Serif({
  subsets: ["latin"],
  style: ["italic", "normal"],
  weight: ["400"],
  variable: "--font-poster-instrument",
  display: "swap",
  preload: false,
});

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-poster-cinzel",
  display: "swap",
  preload: false,
});

const syne = Syne({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-poster-syne",
  display: "swap",
  preload: false,
});

const pinyon = Pinyon_Script({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-poster-pinyon",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Community for Coders & Open-Source Projects`,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  authors: [{ name: "Varun Mangwani (Veer)" }],
  creator: "Varun Mangwani (Veer)",
  publisher: SITE_NAME,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Community for Coders & Coding Projects`,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Community for Coders & Coding Projects`,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  verification: {
    google: "Kmx0x4s6dWvz0PmCmdssBRKiGB7JquRWMjsMD5Yp_K0",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} ${playfair.variable} ${cormorant.variable} ${instrument.variable} ${cinzel.variable} ${syne.variable} ${pinyon.variable}`}
    >
      <body className="min-h-screen bg-[#050505] font-sans text-white antialiased selection:bg-white selection:text-black">
        <RouteLoader />
        {children}
      </body>
    </html>
  );
}
