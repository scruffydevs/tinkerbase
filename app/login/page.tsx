import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = { title: "Log in | TinkerBase", description: "Log in to your TinkerBase parent account." };

export default function Page() {
  return (
    <>
      <Nav page="site" />
      <AuthShell
        tab="login"
        title="Welcome back, builder's parent."
        intro="See your child's lab, track their boxes and check in on the mentor, all in one place."
        perks={["Your child's inventory-aware lab and every box", "What the mentor has learned, for you to confirm", "Progress updates, not screen-time guilt"]}
      >
        <LoginForm />
      </AuthShell>
      <Footer />
    </>
  );
}
