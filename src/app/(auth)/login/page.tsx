import { redirect } from "next/navigation";
import { currentUserId, supabaseAuthEnabled } from "@/server/auth";
import { AuthForm } from "../auth-form";

export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await currentUserId()) redirect("/");
  return <AuthForm mode="login" supabase={supabaseAuthEnabled()} />;
}
