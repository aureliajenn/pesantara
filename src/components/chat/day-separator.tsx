export function DaySeparator({ day }: { day: string }) {
  return (
    <p className="mt-2 mb-1 justify-self-center rounded-full bg-border px-4 py-1 text-small font-medium text-foreground-soft">
      {day}
    </p>
  );
}
