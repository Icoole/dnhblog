import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/rmea/")({
  beforeLoad: () => {
    throw redirect({ to: "/rmae" });
  },
});
