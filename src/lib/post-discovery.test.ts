import { expect, test } from "bun:test";
import { filterArticles } from "./post-discovery";

const posts = [
  { title: "The Seed", excerpt: "A quiet beginning", category: "Capacity" },
  { title: "Faith at Work", excerpt: "Purpose every day", category: "Faith" },
];
test("article search matches titles regardless of case", () => {
  expect(filterArticles(posts, "  SEED ", "All")).toEqual([posts[0]]);
});
test("category selection shows only its articles", () => {
  expect(filterArticles(posts, "", "Faith")).toEqual([posts[1]]);
});
test("search and category selection apply together", () => {
  expect(filterArticles(posts, "Seed", "Faith")).toEqual([]);
});