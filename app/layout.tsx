import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";

const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Maple Street Summer Picnic",
  description: "RSVP for the Maple Street Summer Picnic, Saturday 12 June, 1 pm.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${nunito.variable} antialiased`}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
