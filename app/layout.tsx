import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CodeLab Admin",
  description: "Administration console for CodeLab services"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
