"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { PauseIcon, PlayIcon } from "@/components/icons";
import { ExampleBubble } from "@/components/landing/example-bubble";

const CHAT = [
  { own: true, text: "Mba, kirim sprei bunga biru 20, sama bedcover senja king 10", at: 0.3 },
  {
    text: "Sprei bunga birunya yang Melati Biru atau Mawar Biru, Kak? Ukuran King atau Queen?",
    at: 2.6,
    typing: { at: 1.2, seconds: 1.4 },
  },
  { own: true, text: "Yang melati, king", at: 5.4 },
  {
    text: "Siap Kak. 20 Sprei Melati Biru King dan 10 Bedcover Senja King, totalnya Rp7.050.000 setelah diskon 6%.",
    at: 8.2,
    typing: { at: 6.6, seconds: 1.6 },
  },
  { own: true, text: "Oke, makasih mba", at: 11.2 },
];

const BUTTON_LABELS = {
  waiting: "Putar percakapan",
  playing: "Jeda percakapan",
  paused: "Lanjutkan percakapan",
  done: "Putar percakapan",
};

type State = keyof typeof BUTTON_LABELS;

// Plays when it comes into view, and again when the visitor presses the area or "Untuk agen".
export function AgentConversation({ children }: { children: ReactNode }) {
  const areaRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<State>("waiting");
  // A new key starts the animations from the beginning.
  const [round, setRound] = useState(0);

  function play() {
    setRound((current) => current + 1);
    setState("playing");
  }

  useEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    let visible = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.3 && !visible) {
          visible = true;
          play();
        } else if (!entry.isIntersecting && visible) {
          visible = false;
          setState("waiting");
        }
      },
      { threshold: [0, 0.3] },
    );
    observer.observe(area);

    function replayFromLink(event: MouseEvent) {
      if (event.target instanceof Element && event.target.closest('a[href="#agen"]')) play();
    }
    document.addEventListener("click", replayFromLink);
    return () => {
      observer.disconnect();
      document.removeEventListener("click", replayFromLink);
    };
  }, []);

  function toggle() {
    if (state === "playing") setState("paused");
    else if (state === "paused") setState("playing");
    else play();
  }

  const Icon = state === "playing" ? PauseIcon : PlayIcon;

  return (
    <div
      ref={areaRef}
      onClick={(event) => {
        if (!(event.target as Element).closest("a, button")) play();
      }}
      className="grid cursor-pointer items-center gap-8 overflow-hidden rounded-3xl bg-linear-135 from-[#eaf3ff] to-[#a9cdfb] px-5 py-6 md:p-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:p-12 xl:gap-16 xl:px-16"
    >
      <div>{children}</div>
      <div data-conversation-state={state}>
        <ol key={round} aria-label="Contoh percakapan agen dan sales" className="grid gap-3">
          {CHAT.map(({ own, text, at, typing }, index) => (
            <li
              key={text}
              style={
                {
                  "--delay": `${at}s`,
                  "--typing-at": `${typing?.at}s`,
                  "--typing-for": `${typing?.seconds}s`,
                } as CSSProperties
              }
              onAnimationEnd={(event) => {
                if (index === CHAT.length - 1 && event.target !== event.currentTarget) {
                  setState("done");
                }
              }}
              className="relative grid"
            >
              {typing && (
                <span
                  aria-hidden="true"
                  data-typing
                  className="absolute top-0 left-0 flex gap-1 rounded-2xl rounded-bl-sm bg-surface p-4 opacity-0 shadow-[0_4px_16px_rgb(30_70_150/0.12)] *:size-2 *:rounded-full *:bg-[#8fb4ea]"
                >
                  <span />
                  <span style={{ animationDelay: "0.15s" }} />
                  <span style={{ animationDelay: "0.3s" }} />
                </span>
              )}
              <div
                data-bubble
                className={`max-w-90 ${own ? "justify-self-end" : "justify-self-start"}`}
              >
                <ExampleBubble
                  name={own ? undefined : "Sales"}
                  own={own}
                  className="text-[0.9375rem]"
                >
                  {own && <span className="sr-only">Agen: </span>}
                  {text}
                </ExampleBubble>
              </div>
            </li>
          ))}
        </ol>
        <button
          type="button"
          aria-label={BUTTON_LABELS[state]}
          onClick={toggle}
          className="mt-4 ml-auto grid size-11 cursor-pointer place-items-center rounded-full bg-surface text-primary shadow-[0_4px_16px_rgb(30_70_150/0.12)] hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:hidden"
        >
          <Icon className="size-5" />
        </button>
      </div>
    </div>
  );
}
