import { describe, expect, it } from "vitest";
import { buildIntakeFormUrl, getIntakeFormConfig, needsIntake } from "./intake";

const FORM_ID = "1FAIpQLSfEViAhehNViIHm139UmdWlEuWinkRKvXV-0bFnpnxyUsLwzw";
const env = {
  INTAKE_FORM_ID: FORM_ID,
  INTAKE_FORM_NAME_ENTRY: "1612278286",
  INTAKE_FORM_EMAIL_ENTRY: "1141116541",
};

describe("getIntakeFormConfig", () => {
  it("reads the form and entry IDs", () => {
    expect(getIntakeFormConfig(env)).toEqual({
      formId: FORM_ID,
      nameEntry: "1612278286",
      emailEntry: "1141116541",
    });
  });

  it("accepts entry IDs copied with the entry. prefix", () => {
    expect(
      getIntakeFormConfig({ ...env, INTAKE_FORM_NAME_ENTRY: "entry.1612278286" })?.nameEntry,
    ).toBe("1612278286");
  });

  it("is off when a value is missing or malformed", () => {
    expect(getIntakeFormConfig({})).toBeNull();
    expect(getIntakeFormConfig({ ...env, INTAKE_FORM_ID: "" })).toBeNull();
    expect(getIntakeFormConfig({ ...env, INTAKE_FORM_ID: "abc/../x" })).toBeNull();
    expect(getIntakeFormConfig({ ...env, INTAKE_FORM_EMAIL_ENTRY: "email" })).toBeNull();
  });
});

describe("buildIntakeFormUrl", () => {
  const config = getIntakeFormConfig(env)!;

  it("builds the embedded pre-filled link with encoded values", () => {
    const url = buildIntakeFormUrl(
      config,
      { name: "Asha Rao & Co", email: "asha+1@example.com" },
      { embedded: true },
    );
    expect(url).toBe(
      `https://docs.google.com/forms/d/e/${FORM_ID}/viewform?usp=pp_url&embedded=true` +
        "&entry.1612278286=Asha%20Rao%20%26%20Co&entry.1141116541=asha%2B1%40example.com",
    );
  });

  it("leaves out embedded=true for the new-tab link", () => {
    const url = buildIntakeFormUrl(config, { name: "A", email: "a@b.co" }, { embedded: false });
    expect(url).not.toContain("embedded");
    expect(new URL(url).searchParams.get("entry.1141116541")).toBe("a@b.co");
  });

  it("cannot add extra parameters through the name", () => {
    const url = buildIntakeFormUrl(
      config,
      { name: "x&entry.999=evil", email: "a@b.co" },
      { embedded: true },
    );
    expect(new URL(url).searchParams.get("entry.999")).toBeNull();
    expect(new URL(url).searchParams.get("entry.1612278286")).toBe("x&entry.999=evil");
  });
});

describe("needsIntake", () => {
  const config = getIntakeFormConfig(env);

  it("asks new clients only", () => {
    expect(needsIntake({ intake_completed_at: null }, config)).toBe(true);
    expect(needsIntake({ intake_completed_at: "2026-12-18T00:00:00Z" }, config)).toBe(false);
  });

  it("skips the step when no form is set up", () => {
    expect(needsIntake({ intake_completed_at: null }, null)).toBe(false);
  });
});
