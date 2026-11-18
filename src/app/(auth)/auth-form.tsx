"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signInAction, signUpAction } from "@/app/actions";

export function AuthForm({ mode, supabase }: { mode: "login" | "signup"; supabase: boolean }) {
  const [state, action, pending] = useActionState(mode === "login" ? signInAction : signUpAction, {} as { error?: string });
  return (
    <div className="min-h-dvh bg-background p-0 sm:p-2.5">
      <div className="grid min-h-dvh place-items-center bg-canvas px-5 py-12 sm:min-h-[calc(100dvh-1.25rem)] sm:rounded-[20px]">
        <div className="grid w-full max-w-5xl items-center gap-10 md:grid-cols-[1.1fr_1fr]">
          <div className="space-y-5">
            <span className="flex items-center gap-2">
              <span className="block h-[22px] w-[40px] rounded-full border-[3px] border-foreground" aria-hidden />
              <span className="text-[15px] font-medium tracking-tight">Notia</span>
            </span>
            <p className="mono-label text-muted-foreground">{"// a calm place to study"}</p>
            <h1 className="display-title">
              <span className="lead">Know what to study next.</span> See what you&apos;ve truly mastered.
            </h1>
            <p className="max-w-md text-[15px] font-light leading-relaxed text-foreground/80">
              Your courses, syllabus, grades and study plan in one calm place. Coverage and mastery are kept apart, grades are calculated honestly, and a small Anthurium collection grows only from real learning.
            </p>
          </div>
          <form action={action} className="space-y-4 rounded-[20px] bg-card p-7">
            <h2 className="text-2xl font-medium tracking-[-0.035em]">{mode === "login" ? "Welcome back" : "Create your account"}</h2>
            {mode === "signup" && (
              <div className="space-y-1.5">
                <Label htmlFor="displayName">What should Notia call you?</Label>
                <Input id="displayName" name="displayName" defaultValue="Nadia" autoComplete="given-name" className="h-11 rounded-xl" />
              </div>
            )}
            {mode === "signup" ? (
              <>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" required autoComplete="email" className="h-11 rounded-xl" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className="h-11 rounded-xl" />
                </div>
              </>
            ) : (
              <>
                <div className="space-y-1.5">
                  <Label htmlFor="passcode">Passcode</Label>
                  <Input id="passcode" name="passcode" type="password" required maxLength={256} autoComplete="current-password" autoCapitalize="none" spellCheck={false} className="h-11 rounded-xl" />
                </div>
                <label htmlFor="rememberDevice" className="flex cursor-pointer items-center gap-2.5 py-1 text-sm text-foreground/80">
                  <input id="rememberDevice" name="rememberDevice" type="checkbox" className="h-4 w-4 rounded border-input accent-primary" />
                  Remember on this device
                </label>
              </>
            )}
            {state?.error && (
              <p role="alert" className="rounded-xl bg-accent px-3 py-2 text-sm text-accent-foreground">
                {state.error}
              </p>
            )}
            <Button type="submit" className="h-12 w-full rounded-2xl text-[15px]" disabled={pending}>
              {pending ? "One moment…" : mode === "login" ? "Sign in" : "Create account"}
            </Button>
            {mode === "signup" && (
              <>
                <p className="text-center text-sm font-light text-muted-foreground">
                  Already have one? <Link className="text-foreground underline underline-offset-4" href="/login">Sign in</Link>
                </p>
                <p className="mono-label text-center text-muted-foreground">{supabase ? "Signed in with Supabase Auth" : "Local account, stored only on this computer"}</p>
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
