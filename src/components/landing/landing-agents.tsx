import { CheckIcon } from "@/components/icons";
import { AgentConversation } from "@/components/landing/agent-conversation";
import { LandingLink } from "@/components/landing/landing-link";
import { Reveal } from "@/components/landing/reveal";

const BENEFITS = [
  "Tulis pesanan dengan kata Anda sendiri",
  "Tanya stok dan harga di chat yang sama",
  "Pantau pengiriman sampai barang tiba",
];

export function LandingAgents() {
  return (
    <section id="agen" className="scroll-mt-20 bg-surface pb-18 md:pb-24">
      <div className="mx-auto w-full max-w-300 px-5 md:px-8">
        <Reveal motion="rise">
          <AgentConversation>
            <h2 className="text-[1.625rem] leading-tight font-bold tracking-[-0.03em] text-balance md:text-[2rem]">
              Untuk agen, memesan semudah mengirim chat
            </h2>
            <ul className="mt-4 mb-8 grid gap-4 text-[0.9375rem] leading-[1.4]">
              {BENEFITS.map((benefit) => (
                <li key={benefit} className="flex gap-3">
                  <CheckIcon className="size-5.5 text-primary-hover" />
                  {benefit}
                </li>
              ))}
            </ul>
            <LandingLink href="/agen/masuk">Masuk sebagai agen</LandingLink>
          </AgentConversation>
        </Reveal>
      </div>
    </section>
  );
}
