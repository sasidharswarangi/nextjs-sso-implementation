import { NextResponse } from "next/server";
import { getSamlClient } from "@/lib/saml";

export async function GET() {
  try {
    const saml = getSamlClient();
    const url = await saml.getAuthorizeUrlAsync("", undefined, {});
    return NextResponse.redirect(url);
  } catch (error) {
    console.error("SAML login initiation failed:", error);
    return NextResponse.json(
      { error: "SAML SSO is not configured correctly." },
      { status: 500 }
    );
  }
}
