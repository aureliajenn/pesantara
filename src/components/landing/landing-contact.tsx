import { ContactForm } from "@/components/landing/contact-form";
import { LandingSection } from "@/components/landing/landing-section";
import { Reveal } from "@/components/landing/reveal";

export function LandingContact() {
  return (
    <LandingSection
      id="hubungi"
      title="Mari rapikan pesanan toko Anda"
      description="Isi data usaha Anda, nanti kami hubungi lewat WhatsApp."
      className="scroll-mt-20 bg-[#eaf3ff]"
    >
      <Reveal motion="rise">
        <ContactForm />
      </Reveal>
    </LandingSection>
  );
}
