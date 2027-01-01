"use client";

import { useId } from "react";
import { ToneSelect } from "@/components/admin/tone-select";
import { MAX_PACKAGE_SESSIONS } from "@/lib/booking/packages";
import type { EditableServiceItem, EditableSessionItem } from "@/lib/site-content-types";
import { inputClass, textareaClass } from "./admin-shared";
import { StringListEditor } from "./string-list-editor";

/** Labelled inputs for admin cards, shared by the cards on the page and the "Add card" popups. */

const labelClass = "block text-xs font-medium text-muted";

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
};

export function TextField({ label, value, onChange, placeholder, className }: FieldProps) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={inputClass}
      />
    </div>
  );
}

export function AreaField({
  label,
  value,
  onChange,
  placeholder,
  className,
  rows = 3,
}: FieldProps & { rows?: number }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={textareaClass}
      />
    </div>
  );
}

/** Whole number. Limits are checked on save, so a number can be typed digit by digit. */
function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  zeroIsEmpty = false,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max?: number;
  /** Shows an empty box for 0, for fields where 0 is not a valid answer. */
  zeroIsEmpty?: boolean;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        step={1}
        value={zeroIsEmpty && value === 0 ? "" : value}
        onChange={(e) => onChange(Math.max(0, Math.round(Number(e.target.value) || 0)))}
        className={inputClass}
      />
    </div>
  );
}

export function SessionFields({
  session,
  update,
  isNew = false,
}: {
  session: EditableSessionItem;
  update: (patch: Partial<EditableSessionItem>) => void;
  /** A new card gets its web address from the title, so the field is left out. */
  isNew?: boolean;
}) {
  return (
    <>
      <div className={`grid gap-4 ${isNew ? "sm:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4"}`}>
        <TextField
          label="Display Title"
          value={session.name}
          onChange={(name) => update({ name })}
          className="sm:col-span-2"
        />
        {isNew ? null : (
          <TextField label="URL Slug" value={session.slug} onChange={(slug) => update({ slug })} />
        )}
        <NumberField
          label="Fee (INR ₹)"
          min={1}
          zeroIsEmpty
          value={Math.round(session.pricePaise / 100)}
          onChange={(rupees) => update({ pricePaise: rupees * 100 })}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <NumberField
          label="Sessions in Package (empty for a single session)"
          min={2}
          max={MAX_PACKAGE_SESSIONS}
          zeroIsEmpty
          value={session.packageSessions ?? 0}
          onChange={(count) => update({ packageSessions: count || undefined })}
        />
        <NumberField
          label="Calendar Duration of One Session (mins)"
          min={15}
          max={240}
          zeroIsEmpty
          value={session.durationMinutes}
          onChange={(durationMinutes) => update({ durationMinutes })}
        />
        <TextField
          label="Duration Display Label"
          value={session.durationLabel ?? ""}
          onChange={(durationLabel) => update({ durationLabel })}
          placeholder="e.g., 60–75 minutes"
        />
        <NumberField
          label="Buffer After Slot (mins)"
          min={0}
          max={60}
          value={session.bufferMinutes}
          onChange={(bufferMinutes) => update({ bufferMinutes })}
        />
      </div>

      <AreaField
        label="Session Description"
        rows={2}
        value={session.description}
        onChange={(description) => update({ description })}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Approaches May Include (optional)"
          value={session.approaches ?? ""}
          onChange={(approaches) => update({ approaches })}
          placeholder="CBT • REBT • Mindfulness"
        />
        <TextField label="Who It Is For" value={session.whoItFor} onChange={(whoItFor) => update({ whoItFor })} />
        <div className="sm:col-span-2">
          <ToneSelect value={session.tone} onChange={(tone) => update({ tone })} />
        </div>
      </div>
    </>
  );
}

export function ServiceFields({
  service,
  update,
  isNew = false,
}: {
  service: EditableServiceItem;
  update: (patch: Partial<EditableServiceItem>) => void;
  /** A new card gets its web address from the title, so the field is left out. */
  isNew?: boolean;
}) {
  return (
    <>
      <div className={`grid gap-3 ${isNew ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
        <TextField label="Eyebrow" value={service.eyebrow} onChange={(eyebrow) => update({ eyebrow })} />
        <TextField label="Title" value={service.title} onChange={(title) => update({ title })} />
        {isNew ? null : <TextField label="Slug" value={service.slug} onChange={(slug) => update({ slug })} />}
      </div>

      <TextField label="Hook Line" value={service.hook} onChange={(hook) => update({ hook })} />
      <ToneSelect value={service.tone} onChange={(tone) => update({ tone })} />
      <TextField
        label="“Approaches may include” line (optional)"
        value={service.approaches ?? ""}
        onChange={(approaches) => update({ approaches })}
        placeholder="e.g., CBT • REBT • Gestalt"
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <AreaField
          label="Short Description (Home Overview)"
          value={service.shortDescription}
          onChange={(shortDescription) => update({ shortDescription })}
        />
        <AreaField
          label="Long Description (/services Page)"
          value={service.longDescription}
          onChange={(longDescription) => update({ longDescription })}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-2 rounded-lg border border-border/60 bg-surface/40 p-3">
          <TextField
            label="Highlights Heading (optional)"
            value={service.highlightsTitle ?? ""}
            onChange={(highlightsTitle) => update({ highlightsTitle })}
            placeholder="e.g., Focus areas"
          />
          <StringListEditor
            label="Highlights Bullet List"
            items={service.highlights ?? []}
            onChange={(highlights) => update({ highlights })}
            inputClass={inputClass}
            textareaClass={textareaClass}
            addLabel="+ Add bullet"
          />
        </div>
        <div className="space-y-2 rounded-lg border border-border/60 bg-surface/40 p-3">
          <TextField
            label="Secondary Highlights Heading (optional)"
            value={service.secondaryHighlightsTitle ?? ""}
            onChange={(secondaryHighlightsTitle) => update({ secondaryHighlightsTitle })}
            placeholder="e.g., Workshop formats"
          />
          <StringListEditor
            label="Secondary Bullet List"
            items={service.secondaryHighlights ?? []}
            onChange={(secondaryHighlights) => update({ secondaryHighlights })}
            inputClass={inputClass}
            textareaClass={textareaClass}
            addLabel="+ Add bullet"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <TextField
          label="Meta Note (optional)"
          value={service.metaNote ?? ""}
          onChange={(metaNote) => update({ metaNote })}
        />
        <TextField label="Button Link Path" value={service.href ?? "/book"} onChange={(href) => update({ href })} />
        <TextField
          label="Button Label"
          value={service.linkLabel ?? ""}
          onChange={(linkLabel) => update({ linkLabel })}
        />
      </div>
    </>
  );
}
