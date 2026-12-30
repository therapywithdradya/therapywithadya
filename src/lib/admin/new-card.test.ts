import { describe, expect, it } from "vitest";
import { blankHelpline, blankSession, checkHelpline, checkSession, uniqueSlug } from "./new-card";

describe("uniqueSlug", () => {
  it("makes a web address from the title", () => {
    expect(uniqueSlug("Payment test - do not book!", [], "session")).toBe("payment-test-do-not-book");
  });

  it("numbers the address when another card already uses it", () => {
    expect(uniqueSlug("Couples Therapy", ["couples-therapy", "couples-therapy-2"], "session")).toBe(
      "couples-therapy-3",
    );
  });

  it("uses the fallback when the title has no Latin letters or digits", () => {
    expect(uniqueSlug("थेरेपी", ["session"], "session")).toBe("session-2");
  });

  it("stays within the 60 characters bookings allow", () => {
    const first = uniqueSlug("a".repeat(90), [], "session");
    expect(first).toHaveLength(60);
    expect(uniqueSlug("a".repeat(90), [first], "session")).toBe(`${"a".repeat(58)}-2`);
  });
});

describe("card checks", () => {
  const session = { ...blankSession(), name: "Test", pricePaise: 100 };

  it("accepts a ₹1 session", () => {
    expect(checkSession(session)).toBeNull();
  });

  it("refuses a session with no title, no fee or an impossible length", () => {
    expect(checkSession({ ...session, name: "  " })).toMatch(/title/);
    expect(checkSession({ ...session, pricePaise: 0 })).toMatch(/₹1/);
    expect(checkSession({ ...session, durationMinutes: 5 })).toMatch(/15 and 240/);
    expect(checkSession({ ...session, bufferMinutes: 90 })).toMatch(/60 minutes/);
  });

  it("needs a name and a number for a helpline", () => {
    expect(checkHelpline(blankHelpline())).toMatch(/name/);
    expect(checkHelpline({ label: "Tele-MANAS", tel: "" })).toMatch(/phone/);
    expect(checkHelpline({ label: "Tele-MANAS", tel: "14416" })).toBeNull();
  });
});
