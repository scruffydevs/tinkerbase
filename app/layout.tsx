import type { Metadata } from "next";
import { Bricolage_Grotesque, DM_Sans, Geist_Mono } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const title = "TinkerBase | Monthly STEM kits. Pay only for what's new.";
const description =
  "A monthly STEM kit subscription for kids about 10 to 14: science, electronics, robotics and engineering. One flat plan, and inventory-aware boxes that contain only the parts your child doesn't already own. An AI mentor guides every build. Join the waitlist.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bricolage.variable} ${dmSans.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
