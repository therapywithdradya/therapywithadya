"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import {
  HOME_SECTION_LABELS,
  type HomeSectionSetting,
  type NavItemSetting,
} from "@/lib/site-content-types";
import {
  AdminSaveBar,
  AdminSectionCard,
  VisibilityToggle,
  type SiteContentTabProps,
} from "./editor-shared";

function move<T>(list: T[], index: number, dir: -1 | 1): T[] {
  const target = index + dir;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(index, 1);
  next.splice(target, 0, item!);
  return next;
}

const iconButton =
  "inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-ink hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-30";

export function MenuLayoutTab({ content, setContent, onSave, isSaving, inputClass }: SiteContentTabProps) {
  const sections = content.layout.home;
  const nav = content.nav;

  const setSections = (home: HomeSectionSetting[]) =>
    setContent((prev) => ({ ...prev, layout: { ...prev.layout, home } }));
  const setNav = (next: NavItemSetting[]) => setContent((prev) => ({ ...prev, nav: next }));

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        await onSave();
      }}
      className="space-y-8"
    >
      <AdminSectionCard
        title="Homepage sections"
        description="Choose which sections appear on the homepage and in what order. The large welcome section at the top always comes first."
      >
        <ol className="space-y-2">
          {sections.map((section, idx) => {
            const label = HOME_SECTION_LABELS[section.key];
            return (
              <li
                key={section.key}
                className={`flex flex-wrap items-center gap-3 rounded-xl border px-4 py-3 ${
                  section.visible ? "border-border bg-background" : "border-dashed border-neutral-300 bg-neutral-50"
                }`}
              >
                <span className="w-6 text-sm font-semibold text-muted" aria-hidden="true">
                  {idx + 1}.
                </span>
                <span className={`flex-1 text-sm font-semibold ${section.visible ? "text-ink" : "text-neutral-600"}`}>
                  {label}
                </span>
                <VisibilityToggle
                  visible={section.visible}
                  itemName={`the ${label} section`}
                  onChange={(visible) =>
                    setSections(sections.map((s, i) => (i === idx ? { ...s, visible } : s)))
                  }
                />
                <button
                  type="button"
                  className={iconButton}
                  onClick={() => setSections(move(sections, idx, -1))}
                  disabled={idx === 0}
                  aria-label={`Move ${label} up`}
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={iconButton}
                  onClick={() => setSections(move(sections, idx, 1))}
                  disabled={idx === sections.length - 1}
                  aria-label={`Move ${label} down`}
                >
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ol>
      </AdminSectionCard>

      <AdminSectionCard
        title="Menu"
        description="Rename or hide the links in the top menu and the footer. The pages themselves stay online, so old links keep working. Home and Book a session are always shown."
      >
        <ol className="space-y-2">
          {nav.map((item, idx) => (
            <li
              key={item.href}
              className={`grid gap-3 rounded-xl border px-4 py-3 sm:grid-cols-[1fr_auto] sm:items-center ${
                item.visible ? "border-border bg-background" : "border-dashed border-neutral-300 bg-neutral-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <label className="sr-only" htmlFor={`nav-label-${idx}`}>
                  Menu label for {item.href}
                </label>
                <input
                  id={`nav-label-${idx}`}
                  type="text"
                  value={item.label}
                  maxLength={24}
                  onChange={(e) =>
                    setNav(nav.map((n, i) => (i === idx ? { ...n, label: e.target.value } : n)))
                  }
                  className={`${inputClass} mt-0! max-w-56`}
                />
                <span className="truncate font-mono text-xs text-muted">{item.href}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <VisibilityToggle
                  visible={item.visible}
                  itemName={`the ${item.label || item.href} menu link`}
                  onChange={(visible) => setNav(nav.map((n, i) => (i === idx ? { ...n, visible } : n)))}
                />
                <button
                  type="button"
                  className={iconButton}
                  onClick={() => setNav(move(nav, idx, -1))}
                  disabled={idx === 0}
                  aria-label={`Move ${item.label} up`}
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={iconButton}
                  onClick={() => setNav(move(nav, idx, 1))}
                  disabled={idx === nav.length - 1}
                  aria-label={`Move ${item.label} down`}
                >
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ol>
      </AdminSectionCard>

      <AdminSaveBar isSaving={isSaving} />
    </form>
  );
}
