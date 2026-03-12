import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Mạnh Trần Weather App",
  description: "Mạnh Trần Weather App với giao diện giống macOS",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="min-h-dvh bg-mac-wallpaper text-slate-100 antialiased">
        <div className="pointer-events-none fixed inset-0 opacity-60 [background:radial-gradient(900px_600px_at_50%_10%,rgba(255,255,255,0.10),transparent_60%)]" />
        <div className="relative mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-4 py-8 sm:px-6">
          <header className="mb-6 flex items-center justify-between rounded-2xl bg-black/30 px-4 py-2 text-xs text-slate-200 ring-1 ring-white/10 backdrop-blur-xl sm:text-sm">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="inline-block size-2.5 rounded-full bg-[#ff5f57]" />
                <span className="inline-block size-2.5 rounded-full bg-[#febc2e]" />
                <span className="inline-block size-2.5 rounded-full bg-[#28c840]" />
              </div>
              <span className="hidden text-xs font-semibold tracking-tight text-slate-50 sm:inline">
                Mạnh Trần Weather App
              </span>
            </div>

            <nav className="flex items-center gap-3">
              <Link
                href="/"
                className="rounded-full px-3 py-1 text-[11px] text-slate-200/80 ring-1 ring-transparent transition hover:bg-white/10 hover:text-slate-50 hover:ring-white/20 sm:text-xs"
              >
                Thời tiết
              </Link>
              <Link
                href="/snake"
                className="rounded-full px-3 py-1 text-[11px] text-slate-200/80 ring-1 ring-transparent transition hover:bg-white/10 hover:text-slate-50 hover:ring-white/20 sm:text-xs"
              >
                Rắn săn mồi
              </Link>
              <Link
                href="/calculator"
                className="rounded-full px-3 py-1 text-[11px] text-slate-200/80 ring-1 ring-transparent transition hover:bg-white/10 hover:text-slate-50 hover:ring-white/20 sm:text-xs"
              >
                Máy tính
              </Link>
            </nav>
          </header>

          {children}
        </div>
      </body>
    </html>
  );
}

