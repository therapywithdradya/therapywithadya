/** Shared pieces for the /admin console: field styles, row types and tab props. */

export const inputClass =
  "mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-ink placeholder:text-muted/60 shadow-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40";

export const selectClass =
  "mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-ink shadow-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40";

export const textareaClass =
  "mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-ink placeholder:text-muted/60 shadow-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40";

export type ShowToast = (type: "success" | "error", text: string) => void;
export type UploadFile = (file: File, onSuccess: (url: string) => void) => Promise<void>;

/** Props for tabs that save rows straight to the database (events, gallery, reviews). */
export interface CollectionTabProps {
  showToast: ShowToast;
  handleFileUpload: UploadFile;
  isSaving: boolean;
  setIsSaving: (value: boolean) => void;
}

export type EventItem = {
  id: string;
  slug: string;
  kind: "event" | "workshop";
  title: string;
  description: string;
  starts_at: string;
  ends_at: string | null;
  location: string | null;
  image_path: string | null;
  is_published: boolean;
  card_tone?: string | null;
};

export type GalleryItem = {
  id: string;
  image_path: string;
  alt_text: string;
  caption: string | null;
  category: string | null;
  sort_order: number;
  is_published: boolean;
};

export type GalleryCategoryItem = {
  slug: string;
  label: string;
  sort_order: number;
};

export type TestimonialItem = {
  id: string;
  display_name: string;
  quote: string;
  rating: number | null;
  is_approved: boolean;
  sort_order: number;
  card_tone?: string | null;
};

export type BookingItem = {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  session_name: string;
  starts_at: string;
  ends_at: string;
  timezone: string;
  booking_status: string;
  payment_status: string;
  amount_paise: number;
  customer_note: string | null;
  created_at: string;
};
