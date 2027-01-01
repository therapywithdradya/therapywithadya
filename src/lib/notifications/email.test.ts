import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockSend } = vi.hoisted(() => ({ mockSend: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("resend", () => ({
  Resend: class {
    emails = { send: mockSend };
  },
}));

import {
  buildAttentionHtml,
  formatEmailDateTime,
  buildClientConfirmationHtml,
  buildPractitionerNotificationHtml,
  sendBookingNotificationEmails,
  type BookingEmailDetails,
} from "./email";

describe("Email Notification Service", () => {
  const sampleDetails: BookingEmailDetails = {
    bookingId: "test-booking-uuid-1234",
    customerName: "Priyanshu Singh",
    customerEmail: "priyanshu@example.com",
    customerPhone: "+919876543210",
    sessionName: "Individual Psychotherapy",
    durationMinutes: 60,
    amountPaise: 150000,
    startsAt: new Date("2026-11-02T07:00:00Z"), // 12:30 PM IST
    endsAt: new Date("2026-11-02T08:00:00Z"),   // 1:30 PM IST
    timezone: "Asia/Kolkata",
    publicToken: "test_token_abc123",
  };

  describe("formatEmailDateTime", () => {
    it("formats dates properly into IST string", () => {
      const formatted = formatEmailDateTime(
        sampleDetails.startsAt,
        sampleDetails.endsAt,
        sampleDetails.timezone,
      );
      expect(formatted).toContain("Monday, 2 November 2026");
      expect(formatted.toLowerCase()).toContain("12:30 pm – 1:30 pm (ist)");
    });
  });

  describe("HTML Templates", () => {
    it("generates client confirmation HTML with details and security links", () => {
      const html = buildClientConfirmationHtml(sampleDetails);
      expect(html).toContain("Therapy with Dr. Adya");
      expect(html).toContain("Priyanshu Singh");
      expect(html).toContain("Individual Psychotherapy (60 min)");
      expect(html).toContain("₹1,500");
      expect(html).toContain("TEST-BOO");
      expect(html).toContain("/book/confirmation/test_token_abc123");
      expect(html).toContain("Vandrevala Foundation");
    });

    it("links to My bookings when there is no private link", () => {
      const html = buildClientConfirmationHtml({ ...sampleDetails, publicToken: undefined });
      expect(html).toContain('/my-bookings" class="btn"');
    });

    it("escapes special HTML characters in client name", () => {
      const html = buildClientConfirmationHtml({
        ...sampleDetails,
        customerName: '<script>alert("hack")</script>',
      });
      expect(html).not.toContain("<script>");
      expect(html).toContain("&lt;script&gt;");
    });

    it("generates practitioner notification HTML with client details", () => {
      const html = buildPractitionerNotificationHtml(sampleDetails);
      expect(html).toContain("New Appointment Confirmed");
      expect(html).toContain("Priyanshu Singh");
      expect(html).toContain("priyanshu@example.com");
      expect(html).toContain("+919876543210");
      expect(html).toContain("₹1,500");
    });
  });

  it("tells both people about the sessions still to arrange in a package", () => {
    const pack = { ...sampleDetails, packageSessions: 3 };
    expect(buildClientConfirmationHtml(pack)).toContain("covers all 3 sessions");
    expect(buildPractitionerNotificationHtml(pack)).toContain("arrange the other 2 sessions");
    expect(buildClientConfirmationHtml(sampleDetails)).not.toContain("Your package");
  });

  describe("calendar failure and attention emails", () => {
    it("tells both people the truth when the calendar event was not created", () => {
      const failed = { ...sampleDetails, calendarSynced: false };
      expect(buildPractitionerNotificationHtml(failed)).toContain("could NOT be added");
      expect(buildClientConfirmationHtml(failed)).not.toContain("invitation has also been sent");
      expect(buildClientConfirmationHtml(sampleDetails)).toContain("invitation has also been sent");
    });

    it("builds an escaped attention email with contact and payment details", () => {
      const html = buildAttentionHtml({
        ...sampleDetails,
        customerName: "<b>A</b>",
        reason: "slot is taken",
        razorpayPaymentId: "pay_1",
      });
      expect(html).toContain("slot is taken");
      expect(html).toContain("pay_1");
      expect(html).toContain("priyanshu@example.com");
      expect(html).not.toContain("<b>A</b>");
    });
  });

  describe("sendBookingNotificationEmails", () => {
    const originalEnv = process.env;

    beforeEach(() => {
      process.env = { ...originalEnv };
      vi.clearAllMocks();
    });

    it("skips gracefully when RESEND_API_KEY is unset without throwing", async () => {
      delete process.env.RESEND_API_KEY;
      const res = await sendBookingNotificationEmails(sampleDetails);
      expect(res.clientSent).toBe(false);
      expect(res.practitionerSent).toBe(false);
    });

    it("sends client replies to the public contact address", async () => {
      process.env.RESEND_API_KEY = "test-key";
      mockSend.mockResolvedValue({ data: { id: "1" }, error: null });
      const res = await sendBookingNotificationEmails(sampleDetails);
      expect(res).toEqual({ clientSent: true, practitionerSent: true });
      expect(mockSend.mock.calls[0]?.[0]).toMatchObject({
        to: ["priyanshu@example.com"],
        replyTo: "adyavats13@gmail.com",
      });
    });
  });
});
