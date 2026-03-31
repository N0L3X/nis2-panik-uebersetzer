import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NIS2-Panik-Übersetzer | In 15 Minuten zum Erst-Audit-Dokument",
  description:
    "Von Panik zu auditfähigem Erst-Dokument – ohne Berater, ohne Excel-Chaos. Für Handwerk, Produktion, Kanzleien und KMU in Deutschland.",
  keywords: ["NIS2", "Compliance", "KMU", "Informationssicherheit", "BSIG", "Handwerk", "Mittelstand"],
  openGraph: {
    title: "NIS2-Panik-Übersetzer",
    description: "In 15 Minuten von Panik zu auditfähigem Erst-Dokument.",
    type: "website",
    locale: "de_DE",
  },
};

import { Toaster } from "sonner";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {children}
        <Toaster position="top-right" richColors theme="dark" />
      </body>
    </html>
  );
}
