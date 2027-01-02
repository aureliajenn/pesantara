"use client";

import Image from "next/image";
import { useId, useState, type ComponentProps, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

const BOX =
  "rounded-3xl bg-surface p-5 shadow-[0_0_0_1px_#e1eaf7,0_20px_48px_rgb(30_70_150/0.12)] md:rounded-full md:py-3 md:pr-3";

type Contact = { name: string; business: string; phone: string };

function findProblem({ name, business, phone }: Contact) {
  if (!name.trim()) return "Isi nama Anda dulu.";
  if (!business.trim()) return "Isi nama usaha Anda dulu.";
  const digits = phone.replace(/\D/g, "").length;
  if (digits < 10 || digits > 15) {
    return "Tulis nomor WhatsApp yang lengkap, misalnya 0812 0000 0001.";
  }
  return null;
}

function ContactField({ label, ...props }: ComponentProps<"input"> & { label: string }) {
  const id = useId();
  return (
    <div className="grid min-w-0 flex-1 gap-1 md:gap-0 md:px-2 md:not-first:border-l md:not-first:border-[#dfe8f4]">
      <label
        htmlFor={id}
        className="text-[0.8125rem] leading-[1.4] font-semibold text-foreground-soft md:px-3 md:text-xs"
      >
        {label}
      </label>
      <input
        {...props}
        id={id}
        className="h-12 w-full min-w-0 rounded-xl bg-[#f3f7fd] px-4 text-[1.0625rem] inset-ring inset-ring-[#c9d8ec] placeholder:text-muted focus-visible:outline-2 focus-visible:outline-primary md:h-8 md:rounded-full md:bg-transparent md:px-3 md:text-[0.9375rem] md:inset-ring-0"
      />
    </div>
  );
}

// This version only shows the form. Nothing is sent or stored.
export function ContactForm() {
  const [contact, setContact] = useState<Contact>({ name: "", business: "", phone: "" });
  const [problem, setProblem] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  function update(values: Partial<Contact>) {
    setContact({ ...contact, ...values });
    setProblem(null);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const found = findProblem(contact);
    setProblem(found);
    setFinished(!found);
  }

  return (
    <div className="grid justify-items-center">
      <div aria-hidden="true" className="mt-6 h-42 overflow-hidden md:h-49">
        <Image
          src={`/images/landing/contact-${finished ? "thanks" : "invite"}.webp`}
          alt=""
          width={620}
          height={600}
          sizes="300px"
          className="h-auto w-65 md:w-75"
        />
      </div>
      {finished ? (
        <div
          role="status"
          className={`flex flex-wrap items-center justify-between gap-4 text-[0.9375rem] font-semibold md:gap-6 md:pl-7 ${BOX}`}
        >
          <p>
            Terima kasih, {contact.name.trim()}! Kami hubungi {contact.business.trim()} di{" "}
            {contact.phone.trim()}.
          </p>
          <Button onClick={() => setFinished(false)}>Ubah data</Button>
        </div>
      ) : (
        <form
          noValidate
          aria-label="Hubungi kami"
          onSubmit={submit}
          className="grid w-full max-w-230 gap-3"
        >
          <div
            className={`flex flex-col gap-4 md:flex-row md:items-center md:gap-0 md:pl-2 ${BOX}`}
          >
            <ContactField
              label="Nama"
              autoComplete="name"
              placeholder="Dewi"
              maxLength={80}
              value={contact.name}
              onChange={(event) => update({ name: event.target.value })}
            />
            <ContactField
              label="Nama usaha"
              autoComplete="organization"
              placeholder="Toko Sakura"
              maxLength={80}
              value={contact.business}
              onChange={(event) => update({ business: event.target.value })}
            />
            <ContactField
              label="Nomor WhatsApp"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="0812 0000 0001"
              maxLength={20}
              value={contact.phone}
              onChange={(event) => update({ phone: event.target.value })}
            />
            <Button
              type="submit"
              variant="primary"
              className="min-h-12! px-8! font-medium! text-[0.9375rem]! md:ml-2"
            >
              Kirim
            </Button>
          </div>
          {problem && <Alert tone="danger">{problem}</Alert>}
        </form>
      )}
    </div>
  );
}
