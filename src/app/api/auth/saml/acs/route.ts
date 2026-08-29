import { NextResponse } from "next/server";
import { getSamlClient } from "@/lib/saml";
import { createSamlLoginToken, upsertSamlUser } from "@/lib/db";

function deriveName(profile: Record<string, unknown>, email: string): string {
  const displayName = profile.displayName;
  if (typeof displayName === "string" && displayName.trim()) return displayName;

  const first = profile.firstName;
  const last = profile.lastName;
  if (typeof first === "string" || typeof last === "string") {
    const combined = [first, last].filter((v) => typeof v === "string" && v.trim()).join(" ");
    if (combined) return combined;
  }

  return email.split("@")[0];
}

export async function POST(request: Request) {
  const loginErrorUrl = new URL("/login?error=saml", request.url);

  let samlResponse: string;
  try {
    const formData = await request.formData();
    const value = formData.get("SAMLResponse");
    if (typeof value !== "string") {
      return NextResponse.redirect(loginErrorUrl);
    }
    samlResponse = value;
  } catch (error) {
    console.error("Failed to read SAML ACS request body:", error);
    return NextResponse.redirect(loginErrorUrl);
  }

  try {
    const saml = getSamlClient();
    const { profile } = await saml.validatePostResponseAsync({ SAMLResponse: samlResponse });

    if (!profile) {
      return NextResponse.redirect(loginErrorUrl);
    }

    const email = (profile.email as string | undefined) ?? (profile.mail as string | undefined) ?? profile.nameID;
    if (!email) {
      console.error("SAML assertion did not include an email address.");
      return NextResponse.redirect(loginErrorUrl);
    }

    const name = deriveName(profile, email);
    const user = upsertSamlUser(name, email);
    const token = createSamlLoginToken(user.id);

    const completeUrl = new URL("/saml/complete", request.url);
    completeUrl.searchParams.set("token", token);
    return NextResponse.redirect(completeUrl);
  } catch (error) {
    console.error("SAML assertion validation failed:", error);
    return NextResponse.redirect(loginErrorUrl);
  }
}
