import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TiniTin Platform",
  description: "White-label platform for indoor playgrounds",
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
