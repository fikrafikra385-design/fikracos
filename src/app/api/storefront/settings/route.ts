import { NextResponse } from "next/server";
import { getSettings } from "@/lib/catalog";

/** Public settings (no secrets). Kept for any external caller of the old endpoint. */
export async function GET() {
  const settings = await getSettings();
  return NextResponse.json({ settings });
}
