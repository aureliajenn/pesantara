import type { Metadata } from "next";
import { LandingAgents } from "@/components/landing/landing-agents";
import { LandingContact } from "@/components/landing/landing-contact";
import { LandingFaq } from "@/components/landing/landing-faq";
import { LandingFeatures } from "@/components/landing/landing-features";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingHeader } from "@/components/landing/landing-header";
import { LandingHero } from "@/components/landing/landing-hero";
import { LandingProblems } from "@/components/landing/landing-problems";
import { LandingSteps } from "@/components/landing/landing-steps";
import { LandingWorkspace } from "@/components/landing/landing-workspace";

export const metadata: Metadata = {
  title: "Pesantara | Pesanan dari chat, langsung rapi",
  description:
    "Toko memesan lewat chat seperti biasa. Pesantara menyusunnya menjadi draf pesanan yang siap disetujui sales.",
};

export default function LandingPage() {
  return (
    <div className="overflow-x-clip bg-surface">
      <LandingHeader />
      <main>
        <LandingHero />
        <LandingProblems />
        <LandingSteps />
        <LandingWorkspace />
        <LandingFeatures />
        <LandingAgents />
        <LandingFaq />
        <LandingContact />
      </main>
      <LandingFooter />
    </div>
  );
}
