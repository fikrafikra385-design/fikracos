import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    settings: {
      phone: "0550 00 00 00",
      whatsappNumber: "213550000000",
      instagramUrl: "https://instagram.com",
      facebookUrl: "https://facebook.com",
      affiliateEmail: "contact@paracos.dz",
    },
  });
}
