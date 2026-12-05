import { Categories } from "@/components/Categories";
import { Faq } from "@/components/Faq";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { MentorPreview } from "@/components/MentorPreview";
import { Model } from "@/components/Model";
import { Nav } from "@/components/Nav";
import { Pricing } from "@/components/Pricing";
import { ScrollStory } from "@/components/ScrollStory";
import { WaitlistCta } from "@/components/WaitlistCta";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <ScrollStory />
        <Categories />
        <Model />
        <Pricing />
        <MentorPreview />
        <Faq />
        <WaitlistCta />
      </main>
      <Footer />
    </>
  );
}
