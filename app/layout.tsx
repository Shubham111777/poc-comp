import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { InfraProvider } from "@/components/contexts/InfraContext";
import { RCAPanelProvider } from "@/components/contexts/RCAPanelContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Enterprise Infrastructure Monitoring Platform",
  description: "Enterprise-grade infrastructure monitoring and operations platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning
      >
        <InfraProvider>
          <RCAPanelProvider>
            {children}
          </RCAPanelProvider>
        </InfraProvider>
      </body>
    </html>
  );
}
