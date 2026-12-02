import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VitalMate — personal health journal",
  description:
    "A personal wellness journal. Type one sentence a day; see your 7-day trends and a weekly reflection. Not medical advice.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
