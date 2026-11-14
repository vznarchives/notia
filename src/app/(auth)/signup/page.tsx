import { redirect } from "next/navigation";
import { currentUserId, supabaseAuthEnabled } from "@/server/auth";
import { AuthForm } from "../auth-form";

export const metadata = { title: "Create account" };

export default async function SignupPage() {
  if (await currentUserId()) redirect("/");
  return <AuthForm mode="signup" supabase={supabaseAuthEnabled()} />;
}
