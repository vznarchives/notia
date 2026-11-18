import type { CookieOptions } from "@supabase/ssr";

export const REMEMBER_COOKIE = "notia_remember_device";
export const REMEMBER_SECONDS = 30 * 24 * 60 * 60;
export const SESSION_SECONDS = 12 * 60 * 60;

/** Preserve cookie deletions; otherwise choose persistent vs browser-session storage. */
export function authCookieOptions(options: CookieOptions, remember: boolean): CookieOptions {
  const secureOptions: CookieOptions = {
    ...options,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  };
  if ((options.maxAge !== undefined && options.maxAge <= 0) || (options.expires && options.expires.getTime() <= Date.now())) return secureOptions;
  delete secureOptions.expires;
  delete secureOptions.maxAge;
  if (remember) secureOptions.maxAge = REMEMBER_SECONDS;
  return secureOptions;
}
