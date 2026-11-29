import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CampusFest Growth Lab",
  description: "A data-grounded attendee growth command center for RISA Challenge A.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
