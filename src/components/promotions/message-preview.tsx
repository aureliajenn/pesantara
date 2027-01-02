// The two answers the customer can choose under the message.
export const PROMOTION_ANSWERS = ["Mau", "Tidak dulu"];

export function MessagePreview({ text }: { text: string }) {
  return (
    <div className="grid grid-cols-1 gap-2 rounded-2xl bg-background p-4">
      <p className="rounded-2xl rounded-bl-[5px] bg-surface px-4 py-2 wrap-anywhere whitespace-pre-line shadow-sm">
        {text}
      </p>
      <ul aria-label="Tombol untuk pelanggan" className="grid grid-cols-2 gap-2">
        {PROMOTION_ANSWERS.map((answer) => (
          <li
            key={answer}
            className="rounded-full bg-surface px-3 py-2 text-center font-medium text-link ring-1 ring-border ring-inset"
          >
            {answer}
          </li>
        ))}
      </ul>
    </div>
  );
}
