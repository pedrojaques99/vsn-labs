import { Metadata } from 'next'

export const metadata: Metadata = {
  title: "Donate - Support Visant Labs®",
  description: "Support Visant Labs and help us create more experimental tools. Donate via PIX (Brazil) or USDC (Ethereum).",
  keywords: [
    "donate", "support", "visant labs", "pedro xavier", "pedro jaques",
    "pix", "usdc", "ethereum", "crypto donation", "creative support"
  ],
  openGraph: {
    title: "Donate - Support Visant Labs®",
    description: "Support Visant Labs and help us create more experimental tools and interactive experiences.",
    type: "website",
    url: "https://vsn-labs.vercel.app/donate",
    siteName: "Visant Labs®",
    images: [
      {
        url: "https://vsn-labs.vercel.app/og-image.png",
        width: 1200,
        height: 630,
        alt: "Donate - Support Visant Labs®"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Donate - Support Visant Labs®",
    description: "Support Visant Labs and help us create more experimental tools.",
    images: ["https://vsn-labs.vercel.app/og-image.png"]
  },
  alternates: {
    canonical: "https://vsn-labs.vercel.app/donate"
  },
  robots: {
    index: true,
    follow: true
  }
}

export default function DonateLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}



