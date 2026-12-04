import type { Metadata } from "next";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const description =
  "Monthly STEM kits for kids, with a flat plan and inventory-aware pricing: you only get, and pay for, the parts your child doesn't already own. An AI mentor guides every build. Join the waitlist.";

export const metadata: Metadata = {
  title: "TinkerBase | Your child's first engineering lab",
  description,
  openGraph: {
    title: "TinkerBase | Your child's first engineering lab",
    description,
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bricolage.variable} ${dmSans.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
