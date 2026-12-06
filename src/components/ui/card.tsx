import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Card({
  children,
  className,
  style,
}: {
  children: ReactNode;
  className?: string;
  /** Card tone colour variables (see src/lib/card-tones.ts). */
  style?: CSSProperties;
}) {
  return (
    <div
      style={style}
      className={cn(
        "rounded-card border border-border bg-surface p-6 text-ink shadow-soft",
        className,
      )}
    >
      {children}
    </div>
  );
}
