"use client";

import React, { useEffect, useRef, useState } from "react";
import { HowTo } from "@/components/admin/how-to";
import {
  inputClass,
  selectClass,
  type CollectionTabProps,
  type GalleryCategoryItem,
  type GalleryItem,
} from "@/components/admin/admin-shared";

const defaultCategories: GalleryCategoryItem[] = [
  { slug: "space", label: "Therapy Space & Sanctuary", sort_order: 1 },
  { slug: "workshop", label: "Workshops & Speaking", sort_order: 2 },
  { slug: "modalities", label: "Therapeutic Modalities & Tools", sort_order: 3 },
  { slug: "practice", label: "Clinical Practice", sort_order: 4 },
  { slug: "credentials", label: "Credentials & Certifications", sort_order: 5 },
];

export function GalleryTab({ showToast, handleFileUpload, isSaving, setIsSaving }: CollectionTabProps) {
  const [categoriesList, setCategoriesList] = useState<GalleryCategoryItem[]>(defaultCategories);
  const [isCategoryOrderChanged, setIsCategoryOrderChanged] = useState<boolean>(false);
  const [editingCategorySlug, setEditingCategorySlug] = useState<string | null>(null);
  const [editCategoryLabel, setEditCategoryLabel] = useState<string>("");
  const [draggedCategoryIndex, setDraggedCategoryIndex] = useState<number | null>(null);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [newGalleryPhoto, setNewGalleryPhoto] = useState({
    image_path: "",
    caption: "",
    category: "space",
    alt_text: "Dr. Adya clinical practice photo",
  });
  const galleryPicInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/admin/gallery/categories")
      .then((res) => res.json())
      .then((data) => {
        if (data.categories && data.categories.length > 0) setCategoriesList(data.categories);
      })
      .catch(() => {});
    fetch("/api/admin/gallery")
      .then((res) => res.json())
      .then((data) => {
        if (data.items) setGallery(data.items);
      })
      .catch(() => {});
  }, []);

// Reorder category (Move Up / Move Down)
const handleMoveCategory = (index: number, direction: "up" | "down") => {
  const targetIndex = direction === "up" ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= categoriesList.length) return;
  const next = [...categoriesList];
  const moved = next[index];
  if (!moved) return;
  next.splice(index, 1);
  next.splice(targetIndex, 0, moved);
  const reindexed = next.map((c, i) => ({ ...c, sort_order: i + 1 }));
  setCategoriesList(reindexed);
  setIsCategoryOrderChanged(true);
};

// Drag and drop handlers
const handleDragStart = (index: number) => {
  setDraggedCategoryIndex(index);
};

const handleDragOver = (e: React.DragEvent) => {
  e.preventDefault();
};

const handleDrop = (dropIndex: number) => {
  if (draggedCategoryIndex === null || draggedCategoryIndex === dropIndex) {
    setDraggedCategoryIndex(null);
    return;
  }
  const next = [...categoriesList];
  const moved = next[draggedCategoryIndex];
  if (!moved) {
    setDraggedCategoryIndex(null);
    return;
  }
  next.splice(draggedCategoryIndex, 1);
  next.splice(dropIndex, 0, moved);
  const reindexed = next.map((c, i) => ({ ...c, sort_order: i + 1 }));
  setCategoriesList(reindexed);
  setIsCategoryOrderChanged(true);
  setDraggedCategoryIndex(null);
};

// Save Category Order ("Save Format")
const handleSaveCategoryOrder = async () => {
  setIsSaving(true);
  try {
    const res = await fetch("/api/admin/gallery/categories", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categories: categoriesList }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to save category order");
    if (data.categories) {
      setCategoriesList(data.categories);
    }
    setIsCategoryOrderChanged(false);
    showToast(
      "success",
      "Category order saved! The website gallery now renders in this exact format.",
    );
  } catch (err) {
    showToast("error", err instanceof Error ? err.message : "Error saving category order");
  } finally {
    setIsSaving(false);
  }
};

// Add Category (Default added to bottom)
const handleAddCategory = async (e: React.FormEvent) => {
  e.preventDefault();
  const raw = newCategoryName.trim();
  if (!raw) {
    showToast("error", "Please enter a category name.");
    return;
  }
  const slug = raw.toLowerCase().replace(/[^a-z0-9_-]+/g, "-");
  setIsSaving(true);
  try {
    const res = await fetch("/api/admin/gallery/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label: raw, slug }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to add category");

    if (data.categories) {
      setCategoriesList(data.categories);
    } else {
      const newCat: GalleryCategoryItem = data.category || {
        slug,
        label: raw,
        sort_order: categoriesList.length + 1,
      };
      setCategoriesList((prev) => {
        const without = prev.filter((c) => c.slug !== newCat.slug);
        return [...without, newCat];
      });
    }
    setIsCategoryOrderChanged(false);
    setNewGalleryPhoto((prev) => ({ ...prev, category: slug }));
    setNewCategoryName("");
    showToast(
      "success",
      `Category "${raw}" added at the bottom! Drag or move to change position.`,
    );
  } catch (err) {
    showToast("error", err instanceof Error ? err.message : "Error adding category");
  } finally {
    setIsSaving(false);
  }
};

// Rename Category
const handleStartEditCategory = (cat: GalleryCategoryItem) => {
  setEditingCategorySlug(cat.slug);
  setEditCategoryLabel(cat.label);
};

const handleSaveRenameCategory = async (oldSlug: string) => {
  const trimmed = editCategoryLabel.trim();
  if (!trimmed) {
    showToast("error", "Category name cannot be empty.");
    return;
  }
  setIsSaving(true);
  try {
    const res = await fetch("/api/admin/gallery/categories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ oldSlug, newLabel: trimmed }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to rename category");

    if (data.categories) {
      setCategoriesList(data.categories);
    } else {
      setCategoriesList((prev) =>
        prev.map((c) => (c.slug === oldSlug ? { ...c, label: trimmed } : c)),
      );
    }
    setIsCategoryOrderChanged(false);
    setEditingCategorySlug(null);
    showToast("success", `Category renamed to "${trimmed}"!`);
  } catch (err) {
    showToast("error", err instanceof Error ? err.message : "Error renaming category");
  } finally {
    setIsSaving(false);
  }
};

// Delete Category
const handleDeleteCategory = async (cat: GalleryCategoryItem) => {
  if (
    !confirm(
      `Are you sure you want to delete category "${cat.label}"?\nAll gallery photos in this category will also be deleted from the website.`,
    )
  ) {
    return;
  }
  setIsSaving(true);
  try {
    const res = await fetch(`/api/admin/gallery/categories?slug=${encodeURIComponent(cat.slug)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to delete category");

    if (data.categories) {
      setCategoriesList(data.categories);
    } else {
      setCategoriesList((prev) => prev.filter((c) => c.slug !== cat.slug));
    }
    setIsCategoryOrderChanged(false);
    setGallery((prev) => prev.filter((p) => p.category?.toLowerCase() !== cat.slug.toLowerCase()));
    if (newGalleryPhoto.category === cat.slug) {
      setNewGalleryPhoto((prev) => ({
        ...prev,
        category: categoriesList[0]?.slug || "space",
      }));
    }
    showToast("success", `Category "${cat.label}" deleted.`);
  } catch (err) {
    showToast("error", err instanceof Error ? err.message : "Error deleting category");
  } finally {
    setIsSaving(false);
  }
};

// Add Gallery Photo
const handleAddGalleryPhoto = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!newGalleryPhoto.image_path) {
    showToast("error", "Please upload or provide an image URL.");
    return;
  }
  setIsSaving(true);
  try {
    const res = await fetch("/api/admin/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // The caption doubles as the photo's description for screen readers.
      body: JSON.stringify({
        ...newGalleryPhoto,
        alt_text: newGalleryPhoto.caption.trim() || newGalleryPhoto.alt_text,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to add photo");
    setGallery((prev) => [data.item, ...prev]);
    setNewGalleryPhoto((prev) => ({
      image_path: "",
      caption: "",
      category: prev.category,
      alt_text: "Dr. Adya clinical practice photo",
    }));
    showToast("success", "Photo added to category!");
  } catch (err) {
    showToast("error", err instanceof Error ? err.message : "Error adding photo");
  } finally {
    setIsSaving(false);
  }
};

// Delete Gallery Item
const handleDeleteGallery = async (id: string) => {
  if (!confirm("Are you sure you want to remove this image from the gallery?")) return;
  try {
    const res = await fetch(`/api/admin/gallery/${id}`, { method: "DELETE" });
    if (res.ok) {
      setGallery((prev) => prev.filter((item) => item.id !== id));
      showToast("success", "Gallery image removed.");
    }
  } catch {
    showToast("error", "Failed to delete gallery item.");
  }
};

  return (
    <div className="space-y-8">
      <HowTo
        title="How to add photos to the gallery"
        steps={[
          <>Scroll to <strong>Add Images to Any Category</strong>.</>,
          <>Press <strong>Choose File</strong> and pick a photo from your phone or computer.</>,
          <>Pick the category it belongs to (e.g. Workshops), or make a new category first in the box below this one.</>,
          <>Add a caption that says what is in the photo, e.g. &ldquo;Stress workshop at a school in Delhi&rdquo;. It is also read out to people who can&apos;t see the photo.</>,
          <>Press <strong>+ Add to &hellip; Category</strong>. It shows on the Gallery page straight away.</>,
        ]}
      />
      {/* OPTION 1: CUSTOMIZE CATEGORY SEQUENCE & MANAGE CATEGORIES */}
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                Option 1
              </span>
              {isCategoryOrderChanged && (
                <span className="animate-pulse rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                  Unsaved Sequence
                </span>
              )}
            </div>
            <h2 className="font-heading text-xl font-bold text-ink mt-1">
              Customize Category Sequence &amp; Format
            </h2>
            <p className="mt-1 text-xs text-muted max-w-[70ch]">
              Drag or use ▲ / ▼ to set where each category appears on the website. New categories are added to the bottom by default. Click <strong className="text-primary font-medium">Save Category Order</strong> to render the updated sequence on the live gallery. Preexisting categories can also be edited or deleted.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveCategoryOrder}
              disabled={!isCategoryOrderChanged || isSaving}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold shadow-soft transition-all ${
                isCategoryOrderChanged && !isSaving
                  ? "bg-primary text-on-primary hover:bg-primary-hover ring-2 ring-primary/50 cursor-pointer"
                  : "border border-border bg-background/50 text-muted/60 cursor-not-allowed opacity-50"
              }`}
            >
              💾 {isCategoryOrderChanged ? "Save Category Order" : "Order Saved"}
            </button>
          </div>
        </div>

        {/* Order Alert Banner if Changed */}
        {isCategoryOrderChanged && (
          <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900">
            <div className="flex items-center gap-2">
              <span className="text-base">⚠️</span>
              <span>
                You rearranged the category sequence! Click <strong>&quot;Save Category Order&quot;</strong> to apply this new layout to the public gallery page.
              </span>
            </div>
            <button
              type="button"
              onClick={handleSaveCategoryOrder}
              disabled={isSaving}
              className="self-end sm:self-center whitespace-nowrap rounded-md bg-amber-600 px-3 py-1 font-semibold text-white hover:bg-amber-700 transition-colors"
            >
              Save Format
            </button>
          </div>
        )}

        {/* Ordered Categories List with Drag & Drop and Controls */}
        <div className="mt-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-muted px-1">
            <span>Display Sequence (Top of Page to Bottom)</span>
            <span>Position &amp; Actions</span>
          </div>

          {categoriesList.map((cat, index) => {
            const isEditing = editingCategorySlug === cat.slug;
            const isDragged = draggedCategoryIndex === index;

            return (
              <div
                key={cat.slug}
                draggable={!isEditing}
                onDragStart={() => handleDragStart(index)}
                onDragOver={handleDragOver}
                onDrop={() => handleDrop(index)}
                className={`flex flex-col gap-3 rounded-xl border p-3.5 transition-all sm:flex-row sm:items-center sm:justify-between ${
                  isDragged
                    ? "opacity-50 border-primary border-dashed bg-primary/10"
                    : "border-border bg-background/80 hover:border-border/80"
                }`}
              >
                {/* Left: Position handle + Title / Edit mode */}
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {/* Drag Handle */}
                  <div
                    className="flex h-8 w-8 cursor-grab items-center justify-center rounded-lg border border-border bg-surface text-muted hover:text-ink active:cursor-grabbing select-none"
                    title="Click and drag to reorder category"
                  >
                    ⠿
                  </div>

                  {/* Order Number Badge */}
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-surface border border-border text-xs font-bold text-primary shrink-0">
                    #{index + 1}
                  </span>

                  {isEditing ? (
                    <div className="flex items-center gap-2 flex-1">
                      <input
                        type="text"
                        value={editCategoryLabel}
                        onChange={(e) => setEditCategoryLabel(e.target.value)}
                        className="w-full rounded-lg border border-primary bg-surface px-3 py-1.5 text-sm text-ink shadow-xs focus:outline-none"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleSaveRenameCategory(cat.slug);
                          } else if (e.key === "Escape") {
                            setEditingCategorySlug(null);
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveRenameCategory(cat.slug)}
                        disabled={isSaving}
                        className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary hover:bg-primary-hover transition-colors"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingCategorySlug(null)}
                        className="rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-muted hover:text-ink transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span className="font-semibold text-sm text-ink truncate">
                        {cat.label}
                      </span>
                      <span className="rounded-md border border-border bg-surface px-2 py-0.5 text-[10px] text-muted font-mono">
                        {cat.slug}
                      </span>
                    </div>
                  )}
                </div>

                {/* Right: Reorder & Edit / Delete Buttons */}
                <div className="flex items-center gap-1.5 self-end sm:self-center">
                  {/* Up Button */}
                  <button
                    type="button"
                    onClick={() => handleMoveCategory(index, "up")}
                    disabled={index === 0}
                    title="Move category up on page"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-ink hover:border-primary/50 hover:text-primary transition-colors disabled:opacity-25 disabled:cursor-not-allowed"
                  >
                    ▲
                  </button>

                  {/* Down Button */}
                  <button
                    type="button"
                    onClick={() => handleMoveCategory(index, "down")}
                    disabled={index === categoriesList.length - 1}
                    title="Move category down on page"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-ink hover:border-primary/50 hover:text-primary transition-colors disabled:opacity-25 disabled:cursor-not-allowed"
                  >
                    ▼
                  </button>

                  {/* Rename / Edit Button */}
                  <button
                    type="button"
                    onClick={() => handleStartEditCategory(cat)}
                    title="Rename this category"
                    className="flex h-8 items-center gap-1 rounded-lg border border-border bg-surface px-2.5 text-xs font-medium text-ink hover:border-primary/50 hover:text-primary transition-colors"
                  >
                    ✏️ Edit
                  </button>

                  {/* Delete Button */}
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat)}
                    title="Delete this category and its photos"
                    className="flex h-8 items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 text-xs font-medium text-red-700 hover:bg-red-100 transition-colors"
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Add New Category Form (Appends to bottom by default) */}
        <form
          onSubmit={handleAddCategory}
          className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-5 border-t border-border"
        >
          <div className="flex-1">
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="Enter new category name (e.g. Mindfulness Retreats, Youth Seminars, Art Therapy)"
              className={inputClass}
            />
            <p className="mt-1 text-[11px] text-muted">
              New categories are added to the bottom by default. You can drag or move them up to any desired position.
            </p>
          </div>
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary shadow-soft hover:bg-primary-hover transition-all whitespace-nowrap mt-1.5 disabled:opacity-50"
          >
            + Add to Bottom
          </button>
        </form>
      </div>

      {/* OPTION 2: ADD IMAGES TO ANY CATEGORY */}
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-primary">Option 2</span>
          <h2 className="font-heading text-xl font-bold text-ink mt-0.5">Add Images to Any Category</h2>
          <p className="mt-1 text-xs text-muted">
            Upload an image and choose which category it belongs to. Images added to preexisting categories will append cleanly to that section without changing category order.
          </p>
        </div>

        <form onSubmit={handleAddGalleryPhoto} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-ink">Image File</label>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  type="text"
                  required
                  value={newGalleryPhoto.image_path}
                  onChange={(e) =>
                    setNewGalleryPhoto({ ...newGalleryPhoto, image_path: e.target.value })
                  }
                  placeholder="Upload an image or paste URL"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-ink placeholder:text-muted/60 shadow-xs focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/40"
                />
                <input
                  type="file"
                  accept="image/*"
                  ref={galleryPicInputRef}
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleFileUpload(file, (url) => {
                        setNewGalleryPhoto((prev) => ({ ...prev, image_path: url }));
                      });
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => galleryPicInputRef.current?.click()}
                  className="whitespace-nowrap rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:border-primary/50 hover:text-primary transition-colors"
                >
                  Choose File
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink">Category</label>
              <select
                value={newGalleryPhoto.category}
                onChange={(e) =>
                  setNewGalleryPhoto({ ...newGalleryPhoto, category: e.target.value })
                }
                className={selectClass}
              >
                {categoriesList.map((cat) => (
                  <option key={cat.slug} value={cat.slug} className="bg-background text-ink">
                    {cat.label} ({cat.slug})
                  </option>
                ))}
              </select>
              {/* Quick selection pills */}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {categoriesList.map((cat) => (
                  <button
                    type="button"
                    key={cat.slug}
                    onClick={() => {
                      setNewGalleryPhoto((prev) => ({ ...prev, category: cat.slug }));
                      showToast("success", `Selected category "${cat.label}"`);
                    }}
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] transition-all ${
                      newGalleryPhoto.category === cat.slug
                        ? "border-primary bg-primary/20 text-primary font-semibold"
                        : "border-border bg-background text-muted hover:border-primary/40 hover:text-ink"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-ink">
                Caption / Title (Optional)
              </label>
              <input
                type="text"
                value={newGalleryPhoto.caption}
                onChange={(e) =>
                  setNewGalleryPhoto({ ...newGalleryPhoto, caption: e.target.value })
                }
                placeholder="e.g. Sisyphus Discussion Poster or Tranquil Counseling Corner"
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-on-primary shadow-soft hover:bg-primary-hover disabled:opacity-50 transition-all"
            >
              + Add to &ldquo;{categoriesList.find((c) => c.slug === newGalleryPhoto.category)?.label || newGalleryPhoto.category}&rdquo; Category
            </button>
          </div>
        </form>
      </div>


      {/* Gallery Grid */}
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-3">
          <h3 className="font-heading text-lg font-bold text-ink">
            Current Gallery ({gallery.length} Photos)
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isSaving}
              onClick={async () => {
                if (!confirm("Load the standard clinic photos into your gallery and clean up dummy cards?")) return;
                setIsSaving(true);
                try {
                  const res = await fetch("/api/admin/gallery", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ action: "seed_real_photos" }),
                  });
                  const data = await res.json();
                  if (data.items) setGallery(data.items);
                  showToast("success", "Practice photos loaded successfully!");
                } catch {
                  showToast("error", "Failed to load photos.");
                } finally {
                  setIsSaving(false);
                }
              }}
              className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:border-primary/50 hover:text-primary transition-colors disabled:opacity-50"
            >
              ✨ Load Practice Photos
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={async () => {
                if (!confirm("Clean up and remove dummy placeholder SVGs from seed.sql?")) return;
                setIsSaving(true);
                try {
                  const res = await fetch("/api/admin/gallery", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ action: "clean_placeholders" }),
                  });
                  const data = await res.json();
                  if (data.items) setGallery(data.items);
                  showToast("success", "Dummy placeholders removed!");
                } catch {
                  showToast("error", "Failed to clean placeholders.");
                } finally {
                  setIsSaving(false);
                }
              }}
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 transition-colors disabled:opacity-50"
            >
              Remove Dummy Placeholders
            </button>
          </div>
        </div>


        {gallery.length === 0 ? (
          <p className="mt-4 text-sm text-muted">
            Your gallery is currently empty or using fallback photos. Upload your first picture above!
          </p>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {gallery.map((item) => (
              <div
                key={item.id}
                className="group relative overflow-hidden rounded-xl border border-border bg-background shadow-xs"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image_path}
                  alt={item.alt_text}
                  className="aspect-square w-full object-cover transition-transform group-hover:scale-105"
                />
                <div className="p-2.5">
                  <span className="rounded border border-border bg-surface px-1.5 py-0.5 text-[10px] font-semibold text-muted uppercase">
                    {item.category || "practice"}
                  </span>
                  {item.caption && (
                    <p className="mt-1 truncate text-xs text-ink">{item.caption}</p>
                  )}
                  <button
                    onClick={() => handleDeleteGallery(item.id)}
                    className="mt-2 w-full rounded border border-red-200 bg-red-50 py-1 text-center text-xs font-medium text-red-700 hover:bg-red-100 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
