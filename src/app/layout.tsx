import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TryFirst — One Small Life Experiment at a Time",
  description: "Tijaabi isbeddello yaryar. La soco horumarkaaga. Baro waxa adiga kuu shaqeeya.",
  applicationName: "TryFirst",
  icons: { icon: "/icon.svg" }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="so" suppressHydrationWarning><body>{children}</body></html>;
}
