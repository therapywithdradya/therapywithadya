"use client";

export function StringListEditor({
  label,
  helperText,
  items,
  onChange,
  placeholder = "Enter item...",
  multiline = false,
  inputClass,
  textareaClass,
  addLabel = "+ Add item",
}: {
  label: string;
  helperText?: string;
  items: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  multiline?: boolean;
  inputClass: string;
  textareaClass: string;
  addLabel?: string;
}) {
  const handleItemChange = (index: number, value: string) => {
    const next = [...items];
    next[index] = value;
    onChange(next);
  };

  const handleRemove = (index: number) => {
    onChange(items.filter((_, idx) => idx !== index));
  };

  const handleMove = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [item] = next.splice(index, 1);
    if (item === undefined) return;
    next.splice(target, 0, item);
    onChange(next);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="block text-sm font-medium text-ink">{label}</span>
        <button
          type="button"
          onClick={() => onChange([...items, ""])}
          className="rounded-lg border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary hover:bg-primary/20"
        >
          {addLabel}
        </button>
      </div>
      {helperText ? <p className="mt-1 text-xs text-muted">{helperText}</p> : null}

      <div className="mt-2.5 space-y-2.5">
        {items.map((item, idx) => (
          <div key={idx} className="flex items-start gap-2">
            {multiline ? (
              <textarea
                rows={2}
                value={item}
                onChange={(e) => handleItemChange(idx, e.target.value)}
                placeholder={placeholder}
                className={`${textareaClass} mt-0 flex-1`}
              />
            ) : (
              <input
                type="text"
                value={item}
                onChange={(e) => handleItemChange(idx, e.target.value)}
                placeholder={placeholder}
                className={`${inputClass} mt-0 flex-1`}
              />
            )}
            <div className="flex shrink-0 gap-1 pt-1">
              <button
                type="button"
                onClick={() => handleMove(idx, -1)}
                disabled={idx === 0}
                title="Move up"
                className="rounded border border-border bg-background px-2 py-1 text-xs text-muted hover:text-ink disabled:opacity-30"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => handleMove(idx, 1)}
                disabled={idx === items.length - 1}
                title="Move down"
                className="rounded border border-border bg-background px-2 py-1 text-xs text-muted hover:text-ink disabled:opacity-30"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                title="Remove"
                className="rounded border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
        {items.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border p-3 text-xs text-muted">
            No items yet. Click &ldquo;{addLabel}&rdquo; to add one.
          </p>
        ) : null}
      </div>
    </div>
  );
}
