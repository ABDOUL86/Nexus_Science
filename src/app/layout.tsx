import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FacturaFlow — Gestion de factures et clients",
  description:
    "FacturaFlow est votre outil de facturation et gestion de clients. Créez, envoyez et suivez vos factures en toute simplicité.",
  keywords: [
    "facturation",
    "gestion clients",
    "factures",
    "relances",
    "SaaS",
    "FacturaFlow",
  ],
  authors: [{ name: "FacturaFlow" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "FacturaFlow — Gestion de factures et clients",
    description:
      "Créez, envoyez et suivez vos factures en toute simplicité.",
    siteName: "FacturaFlow",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
