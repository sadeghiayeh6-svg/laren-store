import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/boutiques/ahvaz")({
  beforeLoad: () => {
    throw redirect({ to: "/branches" });
  },
});
