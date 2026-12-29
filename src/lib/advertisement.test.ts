import { test } from "node:test";
import { strictEqual } from "node:assert/strict";
import { advertisementSchema } from "./advertisement";

const ad = { title: "Daffodils event", message: "", target_url: "https://example.com/event", image_url: "", active: true };
test("advertisements accept website links and optional images", () => {
  strictEqual(advertisementSchema.parse(ad).image_url, null);
});
test("advertisements reject executable destination links", () => {
  strictEqual(advertisementSchema.safeParse({ ...ad, target_url: "javascript:alert(1)" }).success, false);
});
test("advertisements require a headline", () => {
  strictEqual(advertisementSchema.safeParse({ ...ad, title: "   " }).success, false);
});
test("advertisements reject insecure image links", () => {
  strictEqual(advertisementSchema.safeParse({ ...ad, image_url: "http://example.com/ad.png" }).success, false);
});