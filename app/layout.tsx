import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";

export const metadata: Metadata = {
  title: "NFT Rarity Engine",
  description: "Real-time rarity leaderboard for Soroban NFT collections",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <header className="border-b border-white/10 px-6 py-4 flex items-center justify-between">
            <span className="font-bold text-lg tracking-tight">🏆 NFT Rarity Engine</span>
            <span className="text-sm text-white/50">Soroban · Stellar</span>
          </header>
          <main className="max-w-7xl mx-auto px-4 py-8">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
