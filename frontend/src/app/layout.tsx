import type { Metadata } from "next";
import { Web3Provider } from "@/context/Web3Context";
import "./globals.css";

export const metadata: Metadata = {
  title: "PortalPay | Premium Web3 Subscription Infrastructure",
  description: "A decentralized, professional SaaS subscription protocol. Accept USD-pegged recurring payments in native POT tokens with automated oracle conversion rates.",
  keywords: ["Web3", "Subscription", "Substrate", "Portaldot", "POT token", "Oracle", "Decentralized Payments", "Ink Smart Contract", "SaaS Billing"],
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
      </head>
      <body className="min-h-full flex flex-col antialiased bg-[#050505] text-[#F8F9FA] selection:bg-purple-600/30 selection:text-white">
        {/* Core State Provider */}
        <Web3Provider>
          {children}
        </Web3Provider>
      </body>
    </html>
  );
}
