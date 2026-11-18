import "server-only";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { authCookieOptions, REMEMBER_COOKIE, REMEMBER_SECONDS, SESSION_SECONDS } from "@/domain/session";
import { rateBudget } from "@/server/connect/oauth";

/**
 * Auth has two modes:
 *  - Supabase Auth, when NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY are set.
 *  - Local accounts (scrypt-hashed password + signed HTTP-only cookie) otherwise, so
 *    NOTIA runs fully offline on this machine.
 * Both resolve to the same `profiles.id`, which scopes every query.
 */
export const supabaseAuthEnabled = () => !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

const COOKIE = "notia_session";


function secret(): string {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  const file = path.resolve(process.cwd(), ".data", "auth-secret");
  try {
    return fs.readFileSync(file, "utf8").trim();
  } catch {
    const s = crypto.randomBytes(32).toString("hex");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, s, { mode: 0o600 });
    return s;
  }
}

function sign(payload: string) {
  return crypto.createHmac("sha256", secret()).update(payload).digest("base64url");
}

function makeToken(userId: string, remember: boolean) {
  const payload = `${userId}.${Math.floor(Date.now() / 1000) + (remember ? REMEMBER_SECONDS : SESSION_SECONDS)}`;
  return `${payload}.${sign(payload)}`;
}

function readToken(token: string | undefined): string | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [uid, exp, sig] = parts;
  const expected = sign(`${uid}.${exp}`);
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  if (!Number.isFinite(Number(exp)) || Number(exp) < Date.now() / 1000) return null;
  return uid;
}

function hashPassword(pw: string) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(pw, salt, 64);
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

function verifyPassword(pw: string, stored: string) {
  const [, saltB64, hashB64] = stored.split("$");
  const hash = crypto.scryptSync(pw, Buffer.from(saltB64, "base64"), 64);
  const expected = Buffer.from(hashB64, "base64");
  return hash.length === expected.length && crypto.timingSafeEqual(hash, expected);
}

export async function supabaseServer(rememberOverride?: boolean) {
  const { createServerClient } = await import("@supabase/ssr");
  const store = await cookies();
  const remember = rememberOverride ?? store.get(REMEMBER_COOKIE)?.value === "1";
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const c of list) store.set(c.name, c.value, authCookieOptions(c.options, remember));
        } catch {
          /* called from a Server Component — the proxy refreshes cookies */
        }
      },
    },
  });
}

export async function currentUserId(): Promise<string | null> {
  if (supabaseAuthEnabled()) {
    const sb = await supabaseServer();
    const { data } = await sb.auth.getUser();
    return data.user?.id ?? null;
  }
  const store = await cookies();
  return readToken(store.get(COOKIE)?.value);
}

export async function getCurrentUser() {
  const id = await currentUserId();
  if (!id) return null;
  const db = await getDb();
  const [profile] = await db.select().from(t.profiles).where(eq(t.profiles.id, id));
  if (!profile) return null;
  return profile;
}

export async function requireUser() {
  const u = await getCurrentUser();
  if (!u) redirect("/login");
  return u;
}

export async function signUp(input: { email: string; password: string; displayName: string }) {
  if (process.env.NOTIA_STUDENT_EMAIL) throw new Error("Account creation is managed by the owner.");
  const email = input.email.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error("Enter a valid email");
  if (input.password.length < 8) throw new Error("Use at least 8 characters for the password");
  const displayName = input.displayName.trim() || "Nadia";
  if (supabaseAuthEnabled()) {
    const sb = await supabaseServer();
    const { error } = await sb.auth.signUp({ email, password: input.password, options: { data: { display_name: displayName } } });
    if (error) throw new Error(error.message);
    return;
  }
  const db = await getDb();
  const existing = await db.select().from(t.localAuthCredentials).where(eq(t.localAuthCredentials.email, email));
  if (existing.length) throw new Error("An account with that email already exists — sign in instead");
  const userId = await db.transaction(async (tx) => {
    const r = await tx.execute(sql`insert into auth.users (email, raw_user_meta_data) values (${email}, ${JSON.stringify({ display_name: displayName })}::jsonb) returning id`);
    const id = (r as unknown as { rows: { id: string }[] }).rows[0].id;
    await tx.insert(t.localAuthCredentials).values({ userId: id, email, passwordHash: hashPassword(input.password) });
    return id;
  });
  await setSessionCookie(userId);
}

export async function signIn(input: { email: string; password: string; remember?: boolean }) {
  const email = input.email.trim().toLowerCase();
  if (supabaseAuthEnabled()) {
    const sb = await supabaseServer(input.remember ?? false);
    const { error } = await sb.auth.signInWithPassword({ email, password: input.password });
    if (error) throw new Error(error.message);
    return;
  }
  const db = await getDb();
  const [cred] = await db.select().from(t.localAuthCredentials).where(eq(t.localAuthCredentials.email, email));
  if (!cred || !verifyPassword(input.password, cred.passwordHash)) throw new Error("Email or password doesn't match");
  await setSessionCookie(cred.userId, input.remember ?? false);
}

/** The account email stays server-side; the form submits only its passcode and preference. */
export async function signInWithPasscode(input: { passcode: string; remember: boolean }) {
  const email = process.env.NOTIA_STUDENT_EMAIL?.trim().toLowerCase();
  if (!email) throw new Error("Passcode sign-in has not been configured yet.");
  if (!input.passcode || input.passcode.length > 256) throw new Error("Enter your passcode.");
  const db = await getDb();
  await rateBudget(db, "passcode-login", 30);
  try {
    await signIn({ email, password: input.passcode, remember: input.remember });
  } catch {
    throw new Error("That passcode didn't match. Please try again.");
  }
  (await cookies()).set(REMEMBER_COOKIE, input.remember ? "1" : "0", authCookieOptions({}, input.remember));
}

export async function signOut() {
  (await cookies()).delete(REMEMBER_COOKIE);
  if (supabaseAuthEnabled()) {
    const sb = await supabaseServer();
    await sb.auth.signOut();
    return;
  }
  (await cookies()).delete(COOKIE);
}

async function setSessionCookie(userId: string, remember = false) {
  (await cookies()).set(COOKIE, makeToken(userId, remember), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(remember ? { maxAge: REMEMBER_SECONDS } : {}),
  });
}
