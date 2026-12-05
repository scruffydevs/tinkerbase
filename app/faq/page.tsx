import type { Metadata } from "next";
import { FaqPage } from "@/components/faq/FaqPage";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";

const title = "FAQ | TinkerBase";
const description = "Answers about TinkerBase: who it's for, how the kits and pricing work, the AI mentor, safety and your child's privacy.";

export const metadata: Metadata = { title, description, openGraph: { title, description, type: "website" } };

export default function Page() {
  return (
    <>
      <Nav page="site" />
      <main>
        <FaqPage />
      </main>
      <Footer />
    </>
  );
}
