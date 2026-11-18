import "server-only";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { authCookieOptions, REMEMBER_COOKIE, REMEMBER_SECONDS, SESSION_SECONDS } from "@/domain/session";
import { rateBudget } from "@/server/connect/oauth";
import { verifyPasscode } from "@/server/passcode-crypto";
import { privateStudentId } from "@/server/private-student";

const COOKIE = "notia_session";
const passcodeHash = () => process.env.NOTIA_PASSCODE_HASH ?? "";

function secret(): string {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  if (process.env.VERCEL || process.env.NODE_ENV === "production") throw new Error("Set AUTH_SECRET before enabling private sign-in.");
  const file = path.resolve(process.env.NOTIA_ROOT ?? process.cwd(), ".data", "auth-secret");
  try { return fs.readFileSync(file, "utf8").trim(); }
  catch {
    const value = crypto.randomBytes(32).toString("hex");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, value, { mode: 0o600 });
    return value;
  }
}
function sign(payload: string) {
  // Changing the configured passcode also invalidates previously signed sessions.
  return crypto.createHmac("sha256", secret()).update(`${payload}.${passcodeHash()}`).digest("base64url");
}
function makeToken(userId: string, remember: boolean) {
  const payload = `${userId}.${Math.floor(Date.now() / 1000) + (remember ? REMEMBER_SECONDS : SESSION_SECONDS)}`;
  return `${payload}.${sign(payload)}`;
}
function readToken(token: string | undefined): string | null {
  if (!token || !passcodeHash()) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [uid, exp, sig] = parts;
  if (!/^[a-f0-9-]{36}$/.test(uid) || !Number.isFinite(Number(exp)) || Number(exp) <= Date.now() / 1000) return null;
  const expected = sign(`${uid}.${exp}`);
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  return uid;
}
export async function currentUserId(): Promise<string | null> {
  return readToken((await cookies()).get(COOKIE)?.value);
}
export async function getCurrentUser() {
  const id = await currentUserId();
  if (!id) return null;
  const [profile] = await (await getDb()).select().from(t.profiles).where(eq(t.profiles.id, id));
  return profile ?? null;
}
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}
/** Private storage is server-only; every caller scopes the object path to the authenticated profile. */
export const supabaseStorageConfigured = () => !!(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL);
export async function supabaseStorageClient() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Configure the server-only Supabase storage credential before uploading materials.");
  const { createClient } = await import("@supabase/supabase-js");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
export async function signInWithPasscode(input: { passcode: string; remember: boolean }) {
  const stored = passcodeHash();
  if (!stored) throw new Error("Passcode sign-in has not been configured yet.");
  if (!input.passcode || input.passcode.length > 256) throw new Error("Enter your passcode.");
  secret();
  const db = await getDb();
  try { await rateBudget(db, "passcode-login", 30); }
  catch { throw new Error("Sign-in is temporarily unavailable. Please try again later."); }
  if (!verifyPasscode(input.passcode, stored)) throw new Error("That passcode didn't match. Please try again.");
  const id = await privateStudentId(db);
  const store = await cookies();
  store.set(COOKIE, makeToken(id, input.remember), authCookieOptions({}, input.remember));
  store.set(REMEMBER_COOKIE, input.remember ? "1" : "0", authCookieOptions({}, input.remember));
}
export async function signOut() {
  const store = await cookies();
  store.delete(REMEMBER_COOKIE);
  store.delete(COOKIE);
}
