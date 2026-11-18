import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createHmac } from "node:crypto";
import { eq } from "drizzle-orm";
import type { CookieOptions } from "@supabase/ssr";
import { createMemoryDb, type Db } from "@/db/create";
import * as t from "@/db/schema";
import { REMEMBER_COOKIE, REMEMBER_SECONDS, SESSION_SECONDS } from "@/domain/session";

const state = vi.hoisted(() => ({
 jar: new Map<string,string>(),
 writes: [] as {name:string;value:string;options:CookieOptions}[],
}));
let db: Db;
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({cookies:async()=>({
 get:(name:string)=>state.jar.has(name)?{value:state.jar.get(name)!}:undefined,
 set:(name:string,value:string,options:CookieOptions)=>{state.jar.set(name,value);state.writes.push({name,value,options});},
 delete:(name:string)=>state.jar.delete(name),
})}));
vi.mock("@/db/client", () => ({getDb:async()=>db}));
import { currentUserId, signInWithPasscode, signOut } from "@/server/auth";
import { hashPasscode, verifyPasscode } from "@/server/passcode-crypto";
import { privateStudentId } from "@/server/private-student";
const testPasscode="24681357";
beforeAll(async()=>{db=await createMemoryDb();});
beforeEach(()=>{
 state.jar.clear();state.writes=[];
 vi.stubEnv("NOTIA_PASSCODE_HASH",hashPasscode(testPasscode));
 vi.stubEnv("AUTH_SECRET","unit-test-signing-secret");
 vi.stubEnv("NOTIA_STUDENT_EMAIL","");
 // Configured Supabase public variables must not turn this back into email authentication.
 vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL","https://example.supabase.co");
 vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY","example-public-key");
});
describe("Private passcode access",()=>{
 it("opens one stable student profile with no email or Supabase Auth identity",async()=>{
  await signInWithPasscode({passcode:testPasscode,remember:false});
  const id=await currentUserId();expect(id).toBeTruthy();
  const [profile]=await db.select().from(t.profiles).where(eq(t.profiles.id,id!));expect(profile.email).toBe("");
  await signOut();await signInWithPasscode({passcode:testPasscode,remember:false});expect(await currentUserId()).toBe(id);
 });
 it.each([false,true])("honors Remember without storing the passcode (remember=%s)",async remember=>{
  await signInWithPasscode({passcode:testPasscode,remember});
  const cookie=state.writes.find(w=>w.name==="notia_session")!;
  expect(cookie.options.maxAge).toBe(remember?REMEMBER_SECONDS:undefined);
  expect(cookie.options.httpOnly).toBe(true);expect(cookie.options.sameSite).toBe("lax");
  expect(state.jar.get(REMEMBER_COOKIE)).toBe(remember?"1":"0");
  expect(state.writes.some(w=>w.value===testPasscode)).toBe(false);
  const remaining=Number(cookie.value.split(".")[1])-Math.floor(Date.now()/1000);
  expect(remaining).toBeGreaterThan((remember?REMEMBER_SECONDS:SESSION_SECONDS)-5);
 });
 it("rejects a wrong passcode without creating a session",async()=>{
  await expect(signInWithPasscode({passcode:"00000000",remember:true})).rejects.toThrow("didn't match");expect(state.writes).toHaveLength(0);
 });
 it("fails closed if the hash is missing or malformed",async()=>{
  vi.stubEnv("NOTIA_PASSCODE_HASH","");await expect(signInWithPasscode({passcode:testPasscode,remember:false})).rejects.toThrow("not been configured");
  vi.stubEnv("NOTIA_PASSCODE_HASH","broken");await expect(signInWithPasscode({passcode:testPasscode,remember:false})).rejects.toThrow("didn't match");expect(state.writes).toHaveLength(0);
 });
 it("invalidates existing sessions after a passcode change",async()=>{
  await signInWithPasscode({passcode:testPasscode,remember:true});expect(await currentUserId()).toBeTruthy();
  vi.stubEnv("NOTIA_PASSCODE_HASH",hashPasscode("87654321"));expect(await currentUserId()).toBeNull();
 });
 it("rejects expired and tampered signed tokens",async()=>{
  await signInWithPasscode({passcode:testPasscode,remember:false});const token=state.jar.get("notia_session")!;
  state.jar.set("notia_session",token+"x");expect(await currentUserId()).toBeNull();
  const payload=`${token.split(".")[0]}.${Math.floor(Date.now()/1000)-1}`;
  const sig=createHmac("sha256",process.env.AUTH_SECRET!).update(`${payload}.${process.env.NOTIA_PASSCODE_HASH}`).digest("base64url");
  state.jar.set("notia_session",`${payload}.${sig}`);expect(await currentUserId()).toBeNull();
 });
 it("clears authentication and Remember on sign-out",async()=>{
  await signInWithPasscode({passcode:testPasscode,remember:true});await signOut();expect(await currentUserId()).toBeNull();expect(state.jar.has(REMEMBER_COOKIE)).toBe(false);
 });
 it("reuses a sole existing profile and refuses to choose between multiple profiles",async()=>{
  const single=await createMemoryDb();const first=crypto.randomUUID();await single.insert(t.profiles).values({id:first,displayName:"Existing student",email:""});
  expect(await privateStudentId(single)).toBe(first);
  const multiple=await createMemoryDb();await multiple.insert(t.profiles).values([{id:crypto.randomUUID(),email:"a@test.invalid"},{id:crypto.randomUUID(),email:"b@test.invalid"}]);
  await expect(privateStudentId(multiple)).rejects.toThrow("Existing records have been preserved");
  expect(await multiple.select().from(t.profiles)).toHaveLength(2);
 });
});
it("uses salted, one-way passcode hashes",()=>{
 const a=hashPasscode(testPasscode),b=hashPasscode(testPasscode);expect(a).not.toBe(b);expect(a).not.toContain(testPasscode);expect(verifyPasscode(testPasscode,a)).toBe(true);expect(verifyPasscode("00000000",a)).toBe(false);
});
