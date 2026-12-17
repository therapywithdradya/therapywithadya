import type { ProfileRow } from "@/types/database";

/**
 * The therapist's intake Google Form. Responses stay in her Google account: this site
 * only shows the form and records that the client said they submitted it.
 */
export type IntakeFormConfig = {
  formId: string;
  nameEntry: string;
  emailEntry: string;
};

const FORM_ID = /^[A-Za-z0-9_-]{20,}$/;
const ENTRY_ID = /^\d+$/;

/** Accepts "1612278286" or "entry.1612278286", as copied from a pre-filled link. */
function toEntryId(value: string | undefined): string | null {
  const id = value?.trim().replace(/^entry\./, "") ?? "";
  return ENTRY_ID.test(id) ? id : null;
}

/** The form settings, or null when they are missing or malformed (the step is then skipped). */
export function getIntakeFormConfig(
  env: Record<string, string | undefined> = process.env,
): IntakeFormConfig | null {
  const formId = env.INTAKE_FORM_ID?.trim() ?? "";
  const nameEntry = toEntryId(env.INTAKE_FORM_NAME_ENTRY);
  const emailEntry = toEntryId(env.INTAKE_FORM_EMAIL_ENTRY);
  if (!FORM_ID.test(formId) || !nameEntry || !emailEntry) {
    return null;
  }
  return { formId, nameEntry, emailEntry };
}

/** The form link with the client's name and email filled in. */
export function buildIntakeFormUrl(
  config: IntakeFormConfig,
  contact: { name: string; email: string },
  { embedded }: { embedded: boolean },
): string {
  const params = [
    "usp=pp_url",
    ...(embedded ? ["embedded=true"] : []),
    `entry.${config.nameEntry}=${encodeURIComponent(contact.name)}`,
    `entry.${config.emailEntry}=${encodeURIComponent(contact.email)}`,
  ];
  return `https://docs.google.com/forms/d/e/${config.formId}/viewform?${params.join("&")}`;
}

/** New clients fill in the form once. Without a configured form there is no step. */
export function needsIntake(
  profile: Pick<ProfileRow, "intake_completed_at">,
  config: IntakeFormConfig | null,
): boolean {
  return config !== null && !profile.intake_completed_at;
}
