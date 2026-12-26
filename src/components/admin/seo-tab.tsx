"use client";

import type { SeoSettings } from "@/lib/site-content-types";
import { AdminSaveBar, AdminSectionCard, type SiteContentTabProps } from "./editor-shared";

function Counter({ value, limit }: { value: string; limit: number }) {
  const over = value.length > limit;
  return (
    <span className={`text-xs ${over ? "font-semibold text-amber-800" : "text-muted"}`}>
      {value.length}/{limit}
      {over ? " — may be cut short in Google" : ""}
    </span>
  );
}

export function SeoTab({ content, setContent, onSave, isSaving, inputClass, textareaClass, onUploadFile }: SiteContentTabProps) {
  const seo = content.seo;
  const update = (patch: Partial<SeoSettings>) =>
    setContent((prev) => ({ ...prev, seo: { ...prev.seo, ...patch } }));

  const field = (key: "homeTitle" | "aboutTitle", label: string) => (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label className="block text-sm font-medium text-ink" htmlFor={`seo-${key}`}>
          {label}
        </label>
        <Counter value={seo[key]} limit={60} />
      </div>
      <input id={`seo-${key}`} type="text" value={seo[key]} onChange={(e) => update({ [key]: e.target.value })} className={inputClass} />
    </div>
  );
  const area = (key: "homeDescription" | "aboutDescription", label: string) => (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label className="block text-sm font-medium text-ink" htmlFor={`seo-${key}`}>
          {label}
        </label>
        <Counter value={seo[key]} limit={160} />
      </div>
      <textarea id={`seo-${key}`} rows={3} value={seo[key]} onChange={(e) => update({ [key]: e.target.value })} className={textareaClass} />
    </div>
  );

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        await onSave();
      }}
      className="space-y-8"
    >
      <AdminSectionCard
        title="Google results"
        description="The title and short description Google shows for your pages. Other pages (Services, Sessions, Events…) use the page title and description you set on their own page editors."
      >
        {field("homeTitle", "Homepage title")}
        {area("homeDescription", "Homepage description")}
        {field("aboutTitle", "About page title")}
        {area("aboutDescription", "About page description")}

        <div className="rounded-xl border border-border bg-background p-4" aria-hidden="true">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Example in Google</p>
          <p className="mt-2 truncate text-lg text-[#1a0dab]">{seo.homeTitle || "Therapy with Dr. Adya"}</p>
          <p className="text-xs text-emerald-800">therapywithdradya.com</p>
          <p className="mt-1 line-clamp-2 text-sm text-neutral-700">{seo.homeDescription}</p>
        </div>
      </AdminSectionCard>

      <AdminSectionCard
        title="Sharing picture"
        description="Shown when someone shares a link to your website on WhatsApp, Instagram or LinkedIn. Best size: 1200 × 630 pixels (a wide picture)."
      >
        <div className="flex flex-wrap items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={seo.shareImageUrl || "/images/og-default.jpg"}
            alt="Current sharing picture"
            className="h-28 w-[13.3rem] rounded-lg border border-border object-cover"
          />
          <div className="space-y-2">
            {onUploadFile ? (
              <label className="inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-border bg-surface px-4 text-sm font-semibold text-ink focus-within:ring-2 focus-within:ring-primary/50 hover:bg-pink-50">
                Upload a new picture
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void onUploadFile(file, (url) => update({ shareImageUrl: url }));
                    e.target.value = "";
                  }}
                />
              </label>
            ) : null}
            {seo.shareImageUrl ? (
              <button
                type="button"
                onClick={() => update({ shareImageUrl: "" })}
                className="block text-sm font-medium text-pink-800 underline underline-offset-4"
              >
                Use the default picture
              </button>
            ) : (
              <p className="text-xs text-muted">Using the default picture.</p>
            )}
          </div>
        </div>
        <p className="text-xs text-muted">
          WhatsApp and others remember a link&apos;s picture for a while, so a new one can take a few days to show there.
        </p>
      </AdminSectionCard>

      <AdminSaveBar isSaving={isSaving} />
    </form>
  );
}
