import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TryFirst — One Small Life Experiment at a Time",
  description: "Try small changes. Track your progress. Learn what works for you.",
  applicationName: "TryFirst",
  icons: { icon: "/icon.svg" }
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, minimumScale: 1, maximumScale: 1, userScalable: false, viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body>{children}</body></html>;
}
