import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { currentUserId } from "@/server/auth";
import { getDb } from "@/db/client";
import { authorizeParams, issueCode, baseUrl } from "@/server/connect/oauth";
import { Consent } from "./consent";
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
    const query = new URLSearchParams();
    for (const [k, v] of Object.entries(await searchParams))
        if (typeof v === "string")
            query.set(k, v);
    const db = await getDb();
    let details;
    try {
        details = await authorizeParams(db, query);
    }
    catch {
        return <main className="p-8"><h1>Connection request unavailable</h1><p>Return to ChatGPT and start connecting again.</p></main>;
    }
    const userId = await currentUserId();
    async function approve(form: FormData) {
        "use server";
        const csrf = String(form.get("csrf") ?? ""), cookie = (await cookies()).get("notia_oauth_csrf")?.value;
        if (!csrf || csrf !== cookie)
            throw new Error("Connection request expired. Reload and try again.");
        const uid = await currentUserId();
        if (!uid)
            throw new Error("Sign in first");
        const dest = await issueCode(await getDb(), uid, new URLSearchParams(String(form.get("query"))));
        (await cookies()).set("notia_oauth_csrf", "", { path: "/oauth/authorize", maxAge: 0 });
        redirect(dest);
    }
    return <main className="mx-auto max-w-lg space-y-5 p-8"><h1 className="text-2xl">Connect ChatGPT to Notia</h1><p>{details.name} requests access to your courses and topic names, and permission to save lessons, mock exams and submitted answer evidence to your Notia account. It cannot change official grades or read your source documents.</p><p>Callback: {new URL(details.uri).hostname}. Only approve if you started this connection.</p>{userId ? <Consent action={approve} query={query.toString()}/> : <><p>Sign in to Notia in another tab, then return here and reload this page.</p><a href={`${baseUrl()}/login`} target="_blank" rel="noopener noreferrer">Open Notia sign-in</a></>}<a className="block underline" href="/settings/connections">Cancel</a></main>;
}
