import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { GROK_PROVIDERS, authClient, authEnabled, signIn } from "@/lib/auth/client";
import { emailAndPasswordEnabled } from "@/lib/auth/email-password";
import { PageIntro } from "@/components/shell";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "ورود | گالری لارن" }] }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");
    const name = String(form.get("name") ?? "مشتری");
    setError("");
    setPending(true);
    try {
      if (mode === "up") {
        const res = await authClient.signUp.email({ email, password, name });
        if (res.error) throw new Error(res.error.message || "ثبت‌نام انجام نشد.");
      } else {
        const res = await authClient.signIn.email({ email, password });
        if (res.error) throw new Error(res.error.message || "ورود انجام نشد.");
      }
      await navigate({ to: "/account" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "ورود انجام نشد.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <PageIntro title="ورود" lede="برای دیدن سفارش‌های همین حساب وارد شوید. خرید بدون حساب هم با پرداخت در محل ممکن است." />
      <div className="mx-auto max-w-sm space-y-3 px-4 py-8">
        {authEnabled && emailAndPasswordEnabled ? (
          <form onSubmit={onSubmit} className="space-y-3">
            {mode === "up" ? (
              <input name="name" placeholder="نام" className="w-full border border-sand px-3 py-3" />
            ) : null}
            <input name="email" type="email" required dir="ltr" placeholder="email" className="w-full border border-sand px-3 py-3 text-end" />
            <input name="password" type="password" required minLength={8} dir="ltr" placeholder="رمز، حداقل ۸ نویسه" className="w-full border border-sand px-3 py-3 text-end" />
            {error ? <p className="text-sm">{error}</p> : null}
            <button disabled={pending} className="min-h-12 w-full bg-ink text-paper" type="submit">
              {mode === "up" ? "ساخت حساب" : "ورود"}
            </button>
            <button type="button" className="text-sm underline" onClick={() => setMode(mode === "in" ? "up" : "in")}>
              {mode === "in" ? "حساب ندارم" : "حساب دارم"}
            </button>
          </form>
        ) : (
          <p className="text-sm">ورود با ایمیل در این نسخه خاموش است.</p>
        )}
        {authEnabled
          ? GROK_PROVIDERS.map((p) => (
              <button
                key={p.providerId}
                type="button"
                className="w-full border border-sand px-4 py-3"
                onClick={() => signIn(p.providerId, { callbackURL: "/account" })}
              >
                ادامه با {p.label}
              </button>
            ))
          : null}
      </div>
    </div>
  );
}
