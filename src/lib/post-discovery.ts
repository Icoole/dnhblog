type SearchablePost = { title: string; excerpt: string; category: string };

export function filterArticles<T extends SearchablePost>(posts: T[], search: string, category: string): T[] {
  const term = search.trim().toLowerCase();
  return posts.filter((post) =>
    (category === "All" || post.category === category) &&
    (!term || `${post.title} ${post.excerpt} ${post.category}`.toLowerCase().includes(term)),
  );
}