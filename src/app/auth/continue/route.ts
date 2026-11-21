import { NextResponse, type NextRequest } from "next/server";
import { getSession, homeFor } from "@/lib/auth";

/** Post-login hop: honours ?next=, otherwise admins go to /admin and clients home. */
export async function GET(req: NextRequest) {
  const next = req.nextUrl.searchParams.get("next");
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") && next !== "/" ? next : null;
  const session = await getSession();
  return NextResponse.redirect(new URL(safeNext ?? homeFor(session), req.url));
}
