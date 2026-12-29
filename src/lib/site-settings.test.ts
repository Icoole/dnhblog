import { test } from "node:test";
import { strictEqual } from "node:assert/strict";
import { socialLinksSchema } from "./site-settings";

const links = { youtube_url: "", instagram_url: "", facebook_url: "", x_url: "", linkedin_url: "" };

test("social links accept an https YouTube profile", () => {
  strictEqual(socialLinksSchema.parse({ ...links, youtube_url: "https://youtube.com/@daffodils" }).youtube_url, "https://youtube.com/@daffodils");
});

test("empty social links remain unset", () => {
  strictEqual(socialLinksSchema.parse(links).youtube_url, null);
});

test("social links reject executable addresses", () => {
  strictEqual(socialLinksSchema.safeParse({ ...links, youtube_url: "javascript:alert(1)" }).success, false);
});
