import { SAML } from "@node-saml/node-saml";

function unescapeNewlines(value: string): string {
  return value.replace(/\\n/g, "\n");
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

export function getSamlClient(): SAML {
  return new SAML({
    issuer: requireEnv("SAML_SP_ENTITY_ID"),
    callbackUrl: requireEnv("SAML_SP_ACS_URL"),
    entryPoint: requireEnv("SAML_IDP_ENTRY_POINT"),
    idpCert: unescapeNewlines(requireEnv("SAML_IDP_CERT")),
    identifierFormat: "urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress",
    wantAssertionsSigned: true,
    wantAuthnResponseSigned: false,
  });
}
