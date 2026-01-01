import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Snap Web Studio - AI Outreach Assistant",
  description: "Professional business outreach assistant for Snap Web Studio",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
