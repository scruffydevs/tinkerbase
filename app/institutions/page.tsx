import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { ContactForm } from "@/components/institutions/ContactForm";
import { Curriculum, InstitutionsHero, WhoFor, Workshops } from "@/components/institutions/Sections";
import { Nav } from "@/components/Nav";

const title = "TinkerBase for schools & institutions | STEM workshops and curriculum";
const description =
  "Hands-on STEM workshops, term programmes and lab partnerships for schools, tinkering labs, colleges, NGOs and companies, with projects mapped to your syllabus.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website" },
};

export default function InstitutionsPage() {
  return (
    <>
      <Nav page="institutions" />
      <main>
        <InstitutionsHero />
        <WhoFor />
        <Workshops />
        <Curriculum />
        <ContactForm />
      </main>
      <Footer />
    </>
  );
}
