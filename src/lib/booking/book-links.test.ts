import { expect, it } from "vitest";
import { sessionParam, withSession } from "./book-links";

it("keeps the chosen session through the intake form", () => {
  const slug = sessionParam("package-3-sessions-60");
  expect(withSession("/book/intake", slug)).toBe("/book/intake?session=package-3-sessions-60");
  expect(withSession("/book", slug)).toBe("/book?session=package-3-sessions-60");
});

it("ignores anything that is not a session address", () => {
  expect(sessionParam("x&next=//evil.example")).toBeUndefined();
  expect(sessionParam(["a", "b"])).toBeUndefined();
  expect(withSession("/book", sessionParam(undefined))).toBe("/book");
});
