import { test } from "node:test";
import { strictEqual } from "node:assert/strict";
import { newsletterEmailSchema } from "./newsletter";

test("newsletter email addresses are normalized", () => {
  strictEqual(newsletterEmailSchema.parse(" Reader@Example.com "), "reader@example.com");
});

test("newsletter rejects an invalid email address", () => {
  strictEqual(newsletterEmailSchema.safeParse("not-an-email").success, false);
});
