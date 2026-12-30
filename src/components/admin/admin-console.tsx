"use client";

import {
  BookOpen,
  CalendarClock,
  CalendarDays,
  ClipboardList,
  ExternalLink,
  FileText,
  Home,
  Images,
  LayoutList,
  MessageSquareQuote,
  MoreHorizontal,
  Search,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { AboutEditorTab } from "@/components/admin/about-editor-tab";
import { inputClass, textareaClass, type ShowToast } from "@/components/admin/admin-shared";
import { BookingsTab } from "@/components/admin/bookings-tab";
import { EventsTab } from "@/components/admin/events-tab";
import { GalleryTab } from "@/components/admin/gallery-tab";
import { HeroHomeTab } from "@/components/admin/hero-home-tab";
import { MenuLayoutTab } from "@/components/admin/menu-layout-tab";
import { PoliciesPagesTab } from "@/components/admin/policies-pages-tab";
import { PreviewPane, previewUrl } from "@/components/admin/preview-pane";
import { ReviewsTab } from "@/components/admin/reviews-tab";
import { ScheduleTab } from "@/components/admin/schedule-tab";
import { SeoTab } from "@/components/admin/seo-tab";
import { ServicesSessionsTab } from "@/components/admin/services-sessions-tab";
import { DEFAULT_SITE_CONTENT, type EditableSiteContent } from "@/lib/site-content-types";

type SectionKey =
  | "home"
  | "about"
  | "services"
  | "pages"
  | "events"
  | "gallery"
  | "reviews"
  | "layout"
  | "schedule"
  | "seo"
  | "bookings";

type ContentKey = keyof EditableSiteContent;

type SectionDef = {
  key: SectionKey;
  label: string;
  icon: LucideIcon;
  /** Page to show in preview. */
  previewPath: string;
  /** Saved with draft / publish. Collections and appointments save on their own. */
  draft: boolean;
  resets?: { label: string; keys: ContentKey[] }[];
};

const GROUPS: { title: string; note?: string; sections: SectionDef[] }[] = [
  {
    title: "Pages",
    sections: [
      {
        key: "home",
        label: "Home & contact",
        icon: Home,
        previewPath: "/",
        draft: true,
        resets: [{ label: "homepage text and photos", keys: ["hero", "homeSections"] }],
      },
      {
        key: "about",
        label: "About",
        icon: BookOpen,
        previewPath: "/about",
        draft: true,
        resets: [{ label: "About page", keys: ["aboutPage"] }],
      },
      {
        key: "services",
        label: "Services & sessions",
        icon: Stethoscope,
        previewPath: "/services",
        draft: true,
        resets: [
          { label: "service cards", keys: ["services", "servicesPage"] },
          { label: "session cards and fees", keys: ["sessions", "sessionsPage"] },
        ],
      },
      {
        key: "pages",
        label: "Other pages & policies",
        icon: FileText,
        previewPath: "/contact",
        draft: true,
        resets: [{ label: "other pages and policies", keys: ["pagesCopy", "legalAndSafety"] }],
      },
    ],
  },
  {
    title: "Collections",
    note: "Saved straight away",
    sections: [
      { key: "events", label: "Events & workshops", icon: CalendarDays, previewPath: "/events", draft: false },
      { key: "gallery", label: "Gallery", icon: Images, previewPath: "/gallery", draft: false },
      { key: "reviews", label: "Reviews", icon: MessageSquareQuote, previewPath: "/reviews", draft: false },
    ],
  },
  {
    title: "Settings",
    sections: [
      {
        key: "layout",
        label: "Menu & homepage layout",
        icon: LayoutList,
        previewPath: "/",
        draft: true,
        resets: [{ label: "menu and homepage layout", keys: ["layout", "nav"] }],
      },
      {
        key: "schedule",
        label: "Booking hours & days off",
        icon: CalendarClock,
        previewPath: "/sessions",
        draft: true,
        resets: [{ label: "booking hours", keys: ["schedule"] }],
      },
      {
        key: "seo",
        label: "Google & sharing",
        icon: Search,
        previewPath: "/",
        draft: true,
        resets: [{ label: "Google and sharing", keys: ["seo"] }],
      },
    ],
  },
  {
    title: "Clients",
    sections: [
      { key: "bookings", label: "Appointments", icon: ClipboardList, previewPath: "/", draft: false },
    ],
  },
];

const ALL_SECTIONS = GROUPS.flatMap((g) => g.sections);

type Status = {
  ready: boolean;
  hasUnpublishedChanges: boolean;
  canUndoPublish: boolean;
  publishedAt: string | null;
};

const buttonBase =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 text-sm sm:px-4 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50";
const primaryButton = `${buttonBase} bg-primary text-on-primary shadow-soft hover:bg-primary-hover`;
const secondaryButton = `${buttonBase} border border-border bg-surface text-ink hover:bg-pink-50`;

/** A button that asks "are you sure?" in place instead of opening a browser dialog. */
function ConfirmButton({
  children,
  confirmLabel,
  onConfirm,
  disabled,
  className,
}: {
  children: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  disabled?: boolean;
  className: string;
}) {
  const [asking, setAsking] = useState(false);
  useEffect(() => {
    if (!asking) return;
    const t = setTimeout(() => setAsking(false), 6000);
    return () => clearTimeout(t);
  }, [asking]);
  return (
    <button
      type="button"
      disabled={disabled}
      className={asking ? `${className} !border-red-300 !bg-red-50 !text-red-800` : className}
      onClick={() => {
        if (asking) {
          setAsking(false);
          onConfirm();
        } else {
          setAsking(true);
        }
      }}
    >
      {asking ? confirmLabel : children}
    </button>
  );
}

function formatWhen(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function AdminConsole({ onLoggedOut }: { onLoggedOut: () => void }) {
  const [active, setActive] = useState<SectionKey>("home");
  const [content, setContent] = useState<EditableSiteContent>(DEFAULT_SITE_CONTENT);
  const [savedJson, setSavedJson] = useState<string>(() => JSON.stringify(DEFAULT_SITE_CONTENT));
  const [status, setStatus] = useState<Status | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);

  const section = ALL_SECTIONS.find((s) => s.key === active)!;
  const isDirty = useMemo(() => JSON.stringify(content) !== savedJson, [content, savedJson]);

  const showToast: ShowToast = useCallback((type, text) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback((current) => (current?.text === text ? null : current)), 5000);
  }, []);

  const applyState = useCallback((data: Record<string, unknown>) => {
    if (data.content) {
      const next = data.content as EditableSiteContent;
      setContent(next);
      setSavedJson(JSON.stringify(next));
    }
    setStatus({
      ready: Boolean(data.ready),
      hasUnpublishedChanges: Boolean(data.hasUnpublishedChanges),
      canUndoPublish: Boolean(data.canUndoPublish),
      publishedAt: (data.publishedAt as string | null) ?? null,
    });
  }, []);

  useEffect(() => {
    fetch("/api/admin/site-content")
      .then(async (res) => {
        if (res.status === 401) {
          onLoggedOut();
          return;
        }
        applyState(await res.json());
      })
      .catch(() => showToast("error", "Could not load the website content. Check your internet and reload."));
  }, [applyState, onLoggedOut, showToast]);

  // Warn before leaving with edits that are not saved as a draft yet.
  useEffect(() => {
    if (!isDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  /** Resolves to an error message, or null when the draft was saved. */
  const saveDraft = useCallback(
    async (next?: EditableSiteContent): Promise<string | null> => {
      setIsSaving(true);
      try {
        const res = await fetch("/api/admin/site-content", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: next ?? content }),
        });
        const data = await res.json();
        if (res.status === 401) onLoggedOut();
        if (!res.ok) throw new Error(data.error || "Could not save.");
        applyState(data);
        setPreviewKey((k) => k + 1);
        showToast("success", "Draft saved. Press Publish when you're ready for visitors to see it.");
        return null;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Could not save.";
        showToast("error", message);
        return message;
      } finally {
        setIsSaving(false);
      }
    },
    [applyState, content, onLoggedOut, showToast],
  );

  const runAction = async (action: "publish" | "revert" | "discard") => {
    if (action === "publish" && isDirty && (await saveDraft()) !== null) return;
    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/site-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (res.status === 401) onLoggedOut();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      applyState(data);
      setPreviewKey((k) => k + 1);
      showToast(
        "success",
        action === "publish"
          ? "Published. Your website now shows these changes."
          : action === "revert"
            ? "Done. The website is back to how it was before your last publish."
            : "Unpublished changes thrown away.",
      );
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsSaving(false);
    }
  };

  const resetToDefault = async (keys: ContentKey[]) => {
    const next = structuredClone(content);
    for (const key of keys) {
      (next as Record<ContentKey, unknown>)[key] = structuredClone(DEFAULT_SITE_CONTENT[key]);
    }
    setContent(next);
    await saveDraft(next);
  };

  const handleFileUpload = async (file: File, onSuccess: (url: string) => void) => {
    setIsSaving(true);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      onSuccess(data.url);
      showToast("success", "Photo uploaded. Save the draft to keep it.");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Upload error");
    } finally {
      setIsSaving(false);
    }
  };

  const logout = async () => {
    await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    }).catch(() => {});
    onLoggedOut();
  };

  const openPreview = () => {
    if (window.matchMedia("(min-width: 1280px)").matches) {
      setPreviewOpen((open) => !open);
    } else {
      window.open(previewUrl(section.previewPath), "_blank", "noopener");
    }
  };

  const tabProps = {
    content,
    setContent,
    onSave: saveDraft,
    isSaving,
    inputClass,
    textareaClass,
    onUploadFile: handleFileUpload,
  };
  const collectionProps = { showToast, handleFileUpload, isSaving, setIsSaving };

  const statusBadge = !status ? null : !status.ready ? (
    <span className="rounded-full border border-red-300 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-800">
      Setup needed
    </span>
  ) : isDirty ? (
    <span className="rounded-full border border-amber-400 bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-950">
      Edits not saved
    </span>
  ) : status.hasUnpublishedChanges ? (
    <span className="rounded-full border border-sky-300 bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-900">
      Draft saved · not published
    </span>
  ) : (
    <span className="rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-900">
      Website up to date
    </span>
  );

  return (
    <div className="min-h-screen bg-[#F6F1E7] pb-16">
      {/* Top bar */}
      <div className="z-30 border-b border-border bg-[#FBF8F2]/95 backdrop-blur md:sticky md:top-[4.5rem]">
        <div className="mx-auto flex max-w-[110rem] flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-heading text-xl font-bold text-ink sm:text-2xl">Website editor</h1>
              {statusBadge}
            </div>
            <p className="hidden text-xs text-muted sm:block">
              {status?.publishedAt ? `Last published ${formatWhen(status.publishedAt)}` : "Edit, preview, then publish."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className={secondaryButton}
              onClick={() => void saveDraft()}
              disabled={isSaving || !isDirty || !status?.ready}
            >
              Save draft
            </button>
            <button type="button" className={secondaryButton} onClick={openPreview} aria-pressed={previewOpen}>
              {previewOpen ? "Hide preview" : "Preview"}
            </button>
            <button
              type="button"
              className={primaryButton}
              onClick={() => void runAction("publish")}
              disabled={isSaving || !status?.ready || (!isDirty && !status?.hasUnpublishedChanges)}
            >
              Publish
            </button>
            <details
              className="relative"
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.currentTarget.open = false;
                  e.currentTarget.querySelector("summary")?.focus();
                }
              }}
            >
              <summary
                className={`${secondaryButton} cursor-pointer list-none px-3 [&::-webkit-details-marker]:hidden`}
                aria-label="More actions"
              >
                <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
              </summary>
              <div className="absolute right-0 z-40 mt-2 w-64 space-y-1 rounded-xl border border-border bg-surface p-2 shadow-card">
                <ConfirmButton
                  className={`${secondaryButton} w-full justify-start border-transparent text-left`}
                  confirmLabel="Click again to throw away"
                  disabled={isSaving || (!isDirty && !status?.hasUnpublishedChanges)}
                  onConfirm={() => void runAction("discard")}
                >
                  Throw away unpublished changes
                </ConfirmButton>
                <ConfirmButton
                  className={`${secondaryButton} w-full justify-start border-transparent text-left`}
                  confirmLabel="Click again to undo"
                  disabled={isSaving || !status?.canUndoPublish}
                  onConfirm={() => void runAction("revert")}
                >
                  Undo last publish
                </ConfirmButton>
                <a
                  href="/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${secondaryButton} w-full justify-start border-transparent text-left`}
                >
                  View live website <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className={`${secondaryButton} w-full justify-start border-transparent text-red-800`}
                >
                  Log out
                </button>
              </div>
            </details>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div aria-live="polite" className="mx-auto max-w-[110rem] px-4 sm:px-6">
        {feedback ? (
          <p
            role={feedback.type === "error" ? "alert" : "status"}
            className={`mt-4 rounded-xl px-4 py-3 text-sm font-medium shadow-card ${
              feedback.type === "success"
                ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border border-red-200 bg-red-50 text-red-800"
            }`}
          >
            {feedback.text}
          </p>
        ) : null}
        {status && !status.ready ? (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
            <p className="font-semibold">The editor needs a one-time database update before it can save.</p>
            <p className="mt-1">
              Ask your developer to run <code className="break-all font-mono">supabase/migrations/0009_site_settings.sql</code>. The
              website itself keeps working meanwhile. Events, gallery, reviews and appointments work now.
            </p>
          </div>
        ) : null}
      </div>

      <div
        className={`mx-auto mt-6 grid max-w-[110rem] gap-6 px-4 sm:px-6 lg:grid-cols-[15rem_minmax(0,1fr)] ${
          previewOpen ? "xl:grid-cols-[15rem_minmax(0,1fr)_minmax(0,1fr)]" : ""
        }`}
      >
        {/* Section menu: a dropdown on small screens, a sidebar from lg */}
        <div className="lg:hidden">
          <label htmlFor="admin-section" className="block text-sm font-semibold text-ink">
            Section to edit
          </label>
          <select
            id="admin-section"
            value={active}
            onChange={(e) => setActive(e.target.value as SectionKey)}
            className={`${inputClass} min-h-11 text-base`}
          >
            {GROUPS.map((group) => (
              <optgroup key={group.title} label={group.title}>
                {group.sections.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <nav aria-label="Editor sections" className="hidden lg:block">
          <div className="sticky top-40 space-y-6">
            {GROUPS.map((group) => (
              <div key={group.title}>
                <p className="px-3 text-xs font-semibold uppercase tracking-wider text-neutral-600">
                  {group.title}
                  {group.note ? (
                    <span className="mt-0.5 block font-normal normal-case tracking-normal">{group.note}</span>
                  ) : null}
                </p>
                <ul className="mt-2 space-y-0.5">
                  {group.sections.map((s) => {
                    const Icon = s.icon;
                    const current = s.key === active;
                    return (
                      <li key={s.key}>
                        <button
                          type="button"
                          onClick={() => setActive(s.key)}
                          aria-current={current ? "page" : undefined}
                          className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                            current
                              ? "bg-neutral-950 font-semibold text-white"
                              : "text-neutral-800 hover:bg-white/80"
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                          {s.label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        {/* Editor */}
        <main className="min-w-0" aria-labelledby="admin-section-title">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <h2 id="admin-section-title" className="font-heading text-2xl font-bold text-ink">
              {section.label}
            </h2>
            {section.resets && status?.ready ? (
              <div className="flex flex-wrap gap-2">
                {section.resets.map((r) => (
                  <ConfirmButton
                    key={r.label}
                    className={`${secondaryButton} min-h-9 px-3 text-xs`}
                    confirmLabel="Click again to reset"
                    disabled={isSaving}
                    onConfirm={() => void resetToDefault(r.keys)}
                  >
                    Reset {r.label} to default
                  </ConfirmButton>
                ))}
              </div>
            ) : null}
          </div>
          {section.draft ? null : (
            <p className="mb-4 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-neutral-700">
              {active === "bookings"
                ? "Appointments booked and paid for through the website."
                : "Changes here are saved straight away. Use the Published switch on each item to show or hide it."}
            </p>
          )}

          {section.draft && !status ? (
            <div className="flex min-h-40 items-center justify-center" role="status">
              <div className="h-7 w-7 animate-spin rounded-full border-4 border-primary border-t-transparent" aria-hidden="true" />
              <span className="sr-only">Loading your website content…</span>
            </div>
          ) : null}
          {status && active === "home" && <HeroHomeTab {...tabProps} />}
          {status && active === "about" && <AboutEditorTab {...tabProps} />}
          {status && active === "services" && <ServicesSessionsTab {...tabProps} />}
          {status && active === "pages" && <PoliciesPagesTab {...tabProps} />}
          {status && active === "layout" && <MenuLayoutTab {...tabProps} />}
          {status && active === "schedule" && <ScheduleTab {...tabProps} />}
          {status && active === "seo" && <SeoTab {...tabProps} />}
          {active === "events" && <EventsTab {...collectionProps} />}
          {active === "gallery" && <GalleryTab {...collectionProps} />}
          {active === "reviews" && <ReviewsTab {...collectionProps} />}
          {active === "bookings" && <BookingsTab />}
        </main>

        {previewOpen ? (
          <aside className="hidden xl:block" aria-label="Preview">
            <PreviewPane path={section.previewPath} reloadKey={previewKey} onClose={() => setPreviewOpen(false)} />
          </aside>
        ) : null}
      </div>
    </div>
  );
}
