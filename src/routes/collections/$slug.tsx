import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/collections/$slug")({
  beforeLoad: () => {
    throw redirect({ to: "/shop" });
  },
});
