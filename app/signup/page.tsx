import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { WaitlistForm } from "@/components/WaitlistForm";

export const metadata: Metadata = { title: "Sign up | TinkerBase", description: "Reserve your TinkerBase parent account before launch." };

export default function Page() {
  return (
    <>
      <Nav page="site" />
      <AuthShell
        tab="signup"
        title="Reserve your parent account."
        intro="Parent accounts open at launch. Reserve yours now and we'll email you a link to set it up."
        perks={["Inventory-aware boxes: only new parts ship", "First access and launch pricing", "No card, no commitment"]}
      >
        <div className="mb-5">
          <h2 className="text-2xl font-extrabold">Create your account</h2>
          <p className="text-sm text-muted">It takes a minute. You choose a password when accounts open.</p>
        </div>
        <WaitlistForm mode="signup" />
      </AuthShell>
      <Footer />
    </>
  );
}
