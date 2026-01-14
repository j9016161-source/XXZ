import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    template: '%s | AETERNA Bio-Dynamic Skin Science',
    default: 'AETERNA | Bio-Dynamic Skin Science',
  },
  description: "Hormonell abgestimmte Hautpflege. Miss deine 'Bounce-Back-Rate' (Elastizität) via KI-Videoanalyse in 4 Sekunden.",
  authors: [{ name: "AETERNA Skin Science" }],
  keywords: ["Hautanalyse", "KI Kosmetik", "Bio-Dynamics", "Elastizität", "Skin Science"],
  openGraph: {
    type: 'website',
    locale: 'de_DE',
    siteName: 'AETERNA',
    title: 'AETERNA | Bio-Dynamic Skin Science',
    description: "Deine Haut spricht mit uns. Decodiere ihre Elastizität.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Bio-Dynamic Reset Protocol",
  "description": "KI-basiertes Hautpflege-Protokoll basierend auf Elastizitäts-Analyse.",
  "brand": {
    "@type": "Brand",
    "name": "AETERNA"
  },
  "offers": {
    "@type": "Offer",
    "price": "149.00",
    "priceCurrency": "EUR",
    "availability": "https://schema.org/InStock"
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#F9F7F2]`}
      >
        {children}
      </body>
    </html>
  );
}
