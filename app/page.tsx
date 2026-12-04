import { Faq } from "@/components/Faq";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import { LabGrows } from "@/components/LabGrows";
import { MentorPreview } from "@/components/MentorPreview";
import { Nav } from "@/components/Nav";
import { Parents } from "@/components/Parents";
import { Waitlist } from "@/components/Waitlist";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <HowItWorks />
        <LabGrows />
        <MentorPreview />
        <Parents />
        <Faq />
        <Waitlist />
      </main>
      <Footer />
    </>
  );
}
