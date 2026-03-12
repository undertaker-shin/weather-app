import type { Metadata } from "next";
import "./globals.css";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Weather",
  description: "Weather app with macOS-like UI",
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
          {children}
        </div>
      </body>
    </html>
  );
}

