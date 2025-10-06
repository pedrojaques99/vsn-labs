import type { Metadata } from "next";
import { Red_Hat_Mono } from "next/font/google";
import "./globals.css";
import BackButton from "./components/BackButton";
import { ThemeProvider } from "@/contexts/ThemeContext";

const redHatMono = Red_Hat_Mono({
  variable: "--font-red-hat-mono",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Visant Labs®",
    template: "%s | Visant Labs®"
  },
  description: "Experimental interactive design lab creating innovative digital experiences, audio visualizers, and creative technology tools. Brazilian independent studio by Pedro Jaques.",
  keywords: [
    "brazilian", "pedro jaques", "pedro xavier", "visant co. studio", 
    "wave effects", "audio visualizer", "ASCII art", "interactive", 
    "visual effects", "experimental", "design", "lab", "creative technology",
    "digital experiences", "youtube mixer", "real-time mixing", "audio tools"
  ],
  authors: [{ name: "Pedro Jaques", url: "https://vsn-labs.vercel.app/jaques-profile" }],
  creator: "Visant Labs®",
  publisher: "Visant Labs®",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "https://vsn-labs.vercel.app",
    siteName: "Visant Labs®",
    title: "Visant Labs® - Experimental Interactive Design Lab",
    description: "Creating innovative digital experiences, audio visualizers, and creative technology tools. Brazilian independent studio by Pedro Jaques.",
    images: [
      {
        url: "https://vsn-labs.vercel.app/og-image.png",
        width: 1200,
        height: 630,
        alt: "Visant Labs® - Experimental Interactive Design Lab"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Visant Labs®",
    description: "Experimental interactive design lab creating innovative digital experiences and creative technology tools.",
    creator: "@visant.co",
    images: ["https://vsn-labs.vercel.app/og-image.png"]
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.json",
  alternates: {
    canonical: "https://vsn-labs.vercel.app"
  },
  verification: {
    google: "your-google-verification-code", // Add your Google Search Console verification code
  },
  other: {
    "theme-color": "#0a0a0a",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html>
      <body
        className={`${redHatMono.variable} antialiased`}
      >
        <ThemeProvider>
          {/* Navigation back button - only show on non-home pages */}
          <BackButton />
          
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
