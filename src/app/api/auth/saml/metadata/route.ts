import { NextResponse } from "next/server";
import { getSamlClient } from "@/lib/saml";

export async function GET() {
  try {
    const saml = getSamlClient();
    const xml = saml.generateServiceProviderMetadata(null, null);
    return new NextResponse(xml, {
      headers: { "Content-Type": "application/xml" },
    });
  } catch (error) {
    console.error("Failed to generate SAML SP metadata:", error);
    return NextResponse.json(
      { error: "SAML SSO is not configured correctly." },
      { status: 500 }
    );
  }
}
