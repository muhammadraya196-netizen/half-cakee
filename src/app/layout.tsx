import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/layout/app-shell";
import { AuthGuard } from "@/components/auth/auth-guard";
import { AppProviders } from "@/components/providers/app-providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Ray Cake POS",
  description: "Enterprise POS SaaS for bakery, cake shop, and restaurant operations",
  manifest: "/manifest.json"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className="scroll-smooth">
      <body className={`${inter.className} antialiased`}>
        <AppProviders>
          <AuthGuard>
            <AppShell>{children}</AppShell>
          </AuthGuard>
        </AppProviders>
      </body>
    </html>
  );
}
