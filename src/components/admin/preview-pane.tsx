"use client";

import { RotateCw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function previewUrl(path: string): string {
  return `/api/admin/preview?path=${encodeURIComponent(path)}`;
}

const SIZES = [
  { key: "phone", label: "Phone", width: 375 },
  { key: "tablet", label: "Tablet", width: 768 },
  { key: "desktop", label: "Computer", width: 1280 },
] as const;

/**
 * The page as visitors would see it with the saved draft, shrunk to fit beside the editor.
 * Reloads after every draft save (reloadKey changes).
 */
export function PreviewPane({
  path,
  reloadKey,
  onClose,
}: {
  path: string;
  reloadKey: number;
  onClose: () => void;
}) {
  const [size, setSize] = useState<(typeof SIZES)[number]["key"]>("phone");
  const [manualReload, setManualReload] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ width: 400, height: 700 });

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setBox({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const target = SIZES.find((s) => s.key === size)!.width;
  const scale = Math.min(1, box.width / target);

  return (
    <div className="sticky top-40 flex h-[calc(100vh-11rem)] flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2">
        <div role="group" aria-label="Preview size" className="flex gap-1">
          {SIZES.map((s) => (
            <button
              key={s.key}
              type="button"
              aria-pressed={size === s.key}
              onClick={() => setSize(s.key)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-primary ${
                size === s.key ? "bg-neutral-950 text-white" : "text-neutral-700 hover:bg-pink-50"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <span className="mr-1 hidden font-mono text-xs text-muted 2xl:inline">{path}</span>
          <button
            type="button"
            onClick={() => setManualReload((n) => n + 1)}
            className="rounded-md p-1.5 text-neutral-700 hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-primary"
            aria-label="Reload preview"
          >
            <RotateCw className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-neutral-700 hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-primary"
            aria-label="Close preview"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
      <p className="border-b border-border bg-amber-50 px-3 py-1.5 text-xs text-amber-950">
        Shows your saved draft. Press Save draft to see new edits here.
      </p>
      <div ref={boxRef} className="relative flex-1 overflow-hidden bg-neutral-200">
        <iframe
          key={`${path}-${reloadKey}-${manualReload}`}
          title={`Preview of ${path}`}
          src={previewUrl(path)}
          className="absolute top-0 border-0 bg-white"
          style={{
            width: target,
            height: box.height / scale,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            left: scale < 1 ? 0 : Math.max(0, (box.width - target) / 2),
          }}
        />
      </div>
    </div>
  );
}
