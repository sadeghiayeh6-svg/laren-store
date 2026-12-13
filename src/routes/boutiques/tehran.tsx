import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/boutiques/tehran")({
  beforeLoad: () => {
    throw redirect({ to: "/branches" });
  },
});
