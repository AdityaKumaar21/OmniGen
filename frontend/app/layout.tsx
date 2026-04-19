import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import ThemeProvider from "@/components/ThemeProvider";
import PageTransition from "@/components/PageTransition";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "OmniGen Store",
  description: "Your one-stop shop for everything",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geist.className} bg-(--background) text-(--foreground) min-h-screen transition-colors duration-300`}>
        <ThemeProvider>
          <Navbar />
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <PageTransition>{children}</PageTransition>
          </main>
          <footer className="border-t border-gray-200 dark:border-white/10 bg-white dark:bg-[#13121f] mt-16 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
            © 2026 OmniGen Store. All rights reserved.
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
