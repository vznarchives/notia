"use client";
import { useEffect, useRef } from "react";
export function Consent({ query, action }: {
    query: string;
    action: (f: FormData) => Promise<void>;
}) {
    const input = useRef<HTMLInputElement>(null);
    useEffect(() => {
        const token = crypto.randomUUID();
        document.cookie = `notia_oauth_csrf=${token}; Path=/oauth/authorize; SameSite=Lax; ${location.protocol === "https:" ? "Secure; " : ""}Max-Age=600`;
        if (input.current)
            input.current.value = token;
    }, []);
    return <form action={action}><input type="hidden" name="query" value={query}/><input ref={input} type="hidden" name="csrf"/><button className="rounded-[10px] bg-primary px-4 py-2 text-primary-foreground">Allow learning updates</button></form>;
}
