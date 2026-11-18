import { beforeEach, describe, expect, it, vi } from "vitest";
import { scryptSync } from "node:crypto";
import type { CookieOptions } from "@supabase/ssr";
import { authCookieOptions, REMEMBER_COOKIE, REMEMBER_SECONDS, SESSION_SECONDS } from "@/domain/session";

const state = vi.hoisted(() => ({
  jar: new Map<string, string>(),
  writes: [] as {name:string;value:string;options:CookieOptions}[],
  calls: [] as {email:string;password:string}[],
  reject: false,
  setter: undefined as undefined | ((list:{name:string;value:string;options:CookieOptions}[]) => void),
  localCred: undefined as undefined | {userId:string;email:string;passwordHash:string},
}));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({cookies:async()=>({
 get:(name:string)=>state.jar.has(name)?{value:state.jar.get(name)!}:undefined,
 set:(name:string,value:string,options:CookieOptions)=>{state.jar.set(name,value);state.writes.push({name,value,options});},
 delete:(name:string)=>state.jar.delete(name),
})}));
vi.mock("@/db/client", () => ({getDb:async()=>({select:()=>({from:()=>({where:async()=>state.localCred?[state.localCred]:[]})})})}));
vi.mock("@/server/connect/oauth", () => ({rateBudget:vi.fn()}));
vi.mock("@supabase/ssr", () => ({createServerClient:(_url:string,_key:string,options:{cookies:{setAll:NonNullable<typeof state.setter>}})=>{
 state.setter=options.cookies.setAll;
 return {auth:{
  signInWithPassword:async(input:{email:string;password:string})=>{
   state.calls.push(input);
   if(state.reject)return {error:{message:"Rejected"}};
   options.cookies.setAll([{name:"sb-project-auth-token",value:"example-session-token",options:{maxAge:400*86400}}]);
   return {error:null};
  },
  signOut:async()=>{options.cookies.setAll([{name:"sb-project-auth-token",value:"",options:{maxAge:0}}]);return {error:null};},
  getUser:async()=>({data:{user:null}}),
 }};
}}));
import { currentUserId, signInWithPasscode, signOut, supabaseServer } from "@/server/auth";
import { rateBudget } from "@/server/connect/oauth";

beforeEach(()=>{
 state.jar.clear();state.writes=[];state.calls=[];state.reject=false;state.localCred=undefined;vi.clearAllMocks();
 vi.stubEnv("NOTIA_STUDENT_EMAIL","student@example.test");
 vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL","https://example.supabase.co");
 vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY","example-public-key");
 vi.stubEnv("AUTH_SECRET","unit-test-signing-secret");
});
const authWrite=()=>state.writes.filter(w=>w.name==="sb-project-auth-token").at(-1)!;

describe("Passcode sign-in",()=>{
 it("uses the server-selected account and session cookies when Remember is off",async()=>{
  await signInWithPasscode({passcode:"example-passcode",remember:false});
  expect(state.calls).toEqual([{email:"student@example.test",password:"example-passcode"}]);
  expect(rateBudget).toHaveBeenCalledWith(expect.anything(),"passcode-login",30);
  expect(authWrite().options.maxAge).toBeUndefined();expect(authWrite().options.expires).toBeUndefined();expect(authWrite().options.httpOnly).toBe(true);
  expect(state.jar.get(REMEMBER_COOKIE)).toBe("0");expect(state.writes.some(w=>w.value==="example-passcode")).toBe(false);
  await supabaseServer();state.setter!([{name:"sb-project-auth-token",value:"refreshed",options:{maxAge:400*86400}}]);
  expect(authWrite().options.maxAge).toBeUndefined();
 });
 it("keeps Remember for 30 days, including token refresh",async()=>{
  await signInWithPasscode({passcode:"example-passcode",remember:true});
  expect(authWrite().options.maxAge).toBe(REMEMBER_SECONDS);
  expect(state.jar.get(REMEMBER_COOKIE)).toBe("1");
  await supabaseServer();state.setter!([{name:"sb-project-auth-token",value:"refreshed",options:{maxAge:400*86400}}]);
  expect(authWrite().options.maxAge).toBe(REMEMBER_SECONDS);
 });
 it("does not create a remembered session after a wrong passcode",async()=>{
  state.reject=true;await expect(signInWithPasscode({passcode:"wrong",remember:true})).rejects.toThrow("didn't match");expect(state.writes).toHaveLength(0);
 });
 it("fails closed without an account configuration or for oversized passcodes",async()=>{
  vi.stubEnv("NOTIA_STUDENT_EMAIL","");await expect(signInWithPasscode({passcode:"test",remember:false})).rejects.toThrow("not been configured");expect(state.calls).toHaveLength(0);
  vi.stubEnv("NOTIA_STUDENT_EMAIL","student@example.test");await expect(signInWithPasscode({passcode:"x".repeat(257),remember:false})).rejects.toThrow("Enter your passcode");expect(rateBudget).not.toHaveBeenCalled();
 });
 it("clears auth and Remember when signing out",async()=>{
  await signInWithPasscode({passcode:"example-passcode",remember:true});await signOut();
  expect(state.jar.has(REMEMBER_COOKIE)).toBe(false);expect(authWrite().value).toBe("");expect(authWrite().options.maxAge).toBe(0);
 });
 it.each([false,true])("uses the requested cookie and token lifetime locally (remember=%s)",async remember=>{
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL","");vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY","");
  const salt=Buffer.from("unit-test-salt");const hash=scryptSync("local-passcode",salt,64);
  const userId="00000000-0000-4000-8000-000000000001";
  state.localCred={userId,email:"student@example.test",passwordHash:`scrypt$${salt.toString("base64")}$${hash.toString("base64")}`};
  await signInWithPasscode({passcode:"local-passcode",remember});
  expect(await currentUserId()).toBe(userId);
  const cookie=state.writes.find(w=>w.name==="notia_session")!;
  expect(cookie.options.maxAge).toBe(remember?REMEMBER_SECONDS:undefined);
  const expires=Number(cookie.value.split(".")[1]);const remaining=expires-Math.floor(Date.now()/1000);
  expect(remaining).toBeGreaterThan((remember?REMEMBER_SECONDS:SESSION_SECONDS)-5);
 });
});

it("preserves deletion cookies and strips persistent expiry from browser sessions",()=>{
 expect(authCookieOptions({maxAge:0},true).maxAge).toBe(0);
 const expiry=new Date(Date.now()+86400_000);
 expect(authCookieOptions({maxAge:10000,expires:expiry},false)).not.toHaveProperty("expires");
 expect(authCookieOptions({maxAge:10000,expires:expiry},false)).not.toHaveProperty("maxAge");
});
