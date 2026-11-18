import { NextResponse } from "next/server";
/** Private passcode sessions are checked server-side by every protected page/action. */
export function proxy() { return NextResponse.next(); }
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
