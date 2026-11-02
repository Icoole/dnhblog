import { test } from "node:test";
import { deepStrictEqual } from "node:assert/strict";
import { filterArticles } from "./post-discovery";

const posts = [
  { title: "The Seed", excerpt: "A quiet beginning", category: "Capacity" },
  { title: "Faith at Work", excerpt: "Purpose every day", category: "Faith" },
];
test("article search matches titles regardless of case", () => {
  deepStrictEqual(filterArticles(posts, "  SEED ", "All"), [posts[0]]);
});
test("category selection shows only its articles", () => {
  deepStrictEqual(filterArticles(posts, "", "Faith"), [posts[1]]);
});
test("search and category selection apply together", () => {
  deepStrictEqual(filterArticles(posts, "Seed", "Faith"), []);
});