import { cn } from "@/lib/utils";

/**
 * A balanced stack of stones, each naming one concern the practice supports:
 * the things a person carries in, set down and steadied. Stones come from the
 * editable "concerns supported" list. The longest label sits at the base so the
 * stack narrows as it rises, like a real cairn.
 */

/** Base to top. Each stone differs in tone, outline, tilt and offset. */
const stones = [
  { tone: "bg-tone-butter border-tone-butter-line", shape: "52% 48% 46% 54% / 58% 55% 45% 42%", tilt: "-rotate-1", shift: "ml-0" },
  { tone: "bg-tone-parrot border-tone-parrot-line", shape: "47% 53% 55% 45% / 52% 46% 54% 48%", tilt: "rotate-2", shift: "ml-5" },
  { tone: "bg-tone-rose border-tone-rose-line", shape: "55% 45% 50% 50% / 48% 58% 42% 52%", tilt: "-rotate-2", shift: "ml-2" },
  { tone: "bg-tone-lilac border-tone-lilac-line", shape: "49% 51% 44% 56% / 56% 50% 50% 44%", tilt: "rotate-1", shift: "ml-7" },
  { tone: "bg-white border-tone-white-line", shape: "50% 50% 53% 47% / 60% 52% 48% 40%", tilt: "-rotate-3", shift: "ml-10" },
] as const;

export function HeroCairn({
  concerns,
  className,
}: {
  concerns: string[];
  className?: string;
}) {
  const picked = concerns
    .map((c) => c.trim())
    .filter(Boolean)
    .slice(0, stones.length)
    .sort((a, b) => b.length - a.length);

  if (picked.length === 0) return null;

  return (
    <ul
      aria-label="Some of the concerns Dr. Adya works with"
      className={cn("flex list-none flex-col-reverse items-start p-0", className)}
    >
      {picked.map((label, i) => {
        const stone = stones[i] ?? stones[0];
        return (
          <li
            key={label}
            className={cn("cairn-stone -mb-1.5 first:mb-0", stone.shift)}
            style={{ animationDelay: `${120 + i * 110}ms` }}
          >
            <span
              className={cn(
                "block border px-5 py-2.5 text-[0.8125rem] font-medium leading-tight text-neutral-800 shadow-[inset_0_-3px_0_rgb(0_0_0/0.06),0_3px_8px_rgb(70_50_30/0.14)] sm:px-6 sm:py-3 sm:text-sm",
                stone.tone,
                stone.tilt,
              )}
              style={{ borderRadius: stone.shape }}
            >
              {label}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
