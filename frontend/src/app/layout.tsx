import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const inter = localFont({
  src: "./fonts/inter-regular.ttf",
  weight: "400",
  variable: "--font-inter",
});
const manrope = localFont({
  src: "./fonts/manrope-semibold.ttf",
  weight: "600",
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  title: "Abricot",
  description: "Gestion collaborative de projets",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${inter.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
