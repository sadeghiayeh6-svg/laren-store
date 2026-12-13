import { createIsomorphicFn } from "@tanstack/react-start";
import type { Lang } from "@/lib/commerce";

function fromCookie(cookie: string): Lang {
  return /(?:^|; )lm_lang=en(?:;|$)/.test(cookie) ? "en" : "fa";
}

export const readLang = createIsomorphicFn()
  .server(async (): Promise<Lang> => {
    const { getRequest } = await import("@tanstack/react-start/server");
    return fromCookie(getRequest()?.headers.get("cookie") ?? "");
  })
  .client((): Lang => fromCookie(document.cookie));
