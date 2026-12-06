import { useId, useRef, type KeyboardEvent } from "react";
import { toneNames, tonePalette, type ToneName } from "@/lib/card-tones";

type Option = { value: ToneName | undefined; label: string; bg: string; line: string };

const options: Option[] = [
  { value: undefined, label: "Auto (rotates with the other cards)", bg: "", line: "" },
  ...toneNames.map((name) => ({
    value: name,
    label: tonePalette[name].label,
    bg: tonePalette[name].bg,
    line: tonePalette[name].line,
  })),
];

/**
 * Card colour picker for admin editors: "Auto" plus every card tone as a
 * swatch. A radio group with one tab stop; arrow keys move and select.
 */
export function ToneSelect({
  value,
  onChange,
  label = "Card colour",
}: {
  value: ToneName | null | undefined;
  onChange: (tone: ToneName | undefined) => void;
  label?: string;
}) {
  const labelId = useId();
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const current = value ?? undefined;
  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === current),
  );

  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = options.length - 1;
    const next =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? index === last ? 0 : index + 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? index === 0 ? last : index - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    onChange(options[next]!.value);
    buttons.current[next]?.focus();
  }

  return (
    <div>
      <p id={labelId} className="block text-xs font-medium text-muted">
        {label}:{" "}
        <span className="text-ink">{options[selectedIndex]!.label}</span>
      </p>
      <div
        role="radiogroup"
        aria-labelledby={labelId}
        className="mt-2 flex flex-wrap gap-2"
      >
        {options.map((option, index) => {
          const checked = index === selectedIndex;
          return (
            <button
              key={option.value ?? "auto"}
              ref={(el) => {
                buttons.current[index] = el;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={option.label}
              title={option.label}
              tabIndex={checked ? 0 : -1}
              onClick={() => onChange(option.value)}
              onKeyDown={(event) => move(event, index)}
              className={`relative size-8 shrink-0 rounded-full border-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                checked ? "ring-2 ring-primary ring-offset-2 ring-offset-surface" : ""
              }`}
              style={
                option.value
                  ? { backgroundColor: option.bg, borderColor: option.line }
                  : {
                      borderColor: "currentColor",
                      background:
                        "conic-gradient(#F6D9DE, #FBE3B6, #DDEDB0, #CDEBD3, #D3E2F5, #E0D6F2, #F6D9DE)",
                    }
              }
            >
              {option.value ? null : (
                <span className="absolute inset-0 grid place-items-center text-[0.625rem] font-bold text-neutral-800">
                  A
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** A collapsed card-colour picker for list rows, showing the current choice. */
export function ToneDisclosure({
  value,
  onChange,
}: {
  value: string | null | undefined;
  onChange: (tone: ToneName | undefined) => void;
}) {
  const tone = toneNames.find((name) => name === value);
  return (
    <details className="mt-2 group">
      <summary className="inline-flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-md text-xs font-medium text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
        <span
          aria-hidden="true"
          className="size-4 rounded-full border"
          style={
            tone
              ? { backgroundColor: tonePalette[tone].bg, borderColor: tonePalette[tone].line }
              : { background: "conic-gradient(#F6D9DE, #FBE3B6, #DDEDB0, #D3E2F5, #E0D6F2, #F6D9DE)" }
          }
        />
        Card colour: {tone ? tonePalette[tone].label : "Auto"}
        <span aria-hidden="true" className="transition group-open:rotate-180">▾</span>
      </summary>
      <div className="mt-2">
        <ToneSelect value={tone} onChange={onChange} />
      </div>
    </details>
  );
}
