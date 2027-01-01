import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/rmea/$slug")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/rmae/$slug", params: { slug: params.slug } });
  },
});
