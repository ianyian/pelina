import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from "jose";
import { getEnv } from "../config/env.js";

export type GoogleIdentity = { sub: string; email: string; name?: string };

let keys: JWTVerifyGetKey = createRemoteJWKSet(
  new URL("https://www.googleapis.com/oauth2/v3/certs"),
);

/** Tests sign their own tokens. */
export function __setTestGoogleKeys(testKeys: JWTVerifyGetKey) {
  keys = testKeys;
}

/** The client IDs registered at Google. They are public. Null: not offered. */
export function googleClientIds() {
  const env = getEnv();
  return {
    web: env.GOOGLE_WEB_CLIENT_ID || null,
    ios: env.GOOGLE_IOS_CLIENT_ID || null,
  };
}

/** Who Google says this is, or null when the token is not a good one for us. */
export async function verifyGoogleToken(
  idToken: string,
): Promise<GoogleIdentity | null> {
  const audience = Object.values(googleClientIds()).filter((id) => id !== null);
  if (audience.length === 0) return null;
  try {
    const { payload } = await jwtVerify(idToken, keys, {
      issuer: ["https://accounts.google.com", "accounts.google.com"],
      audience,
      algorithms: ["RS256"],
      requiredClaims: ["sub", "exp"],
    });
    // An address Google has not checked could belong to somebody else.
    if (
      !payload.sub ||
      typeof payload.email !== "string" ||
      payload.email_verified !== true
    )
      return null;
    return {
      sub: payload.sub,
      email: payload.email.trim().toLowerCase(),
      name: typeof payload.name === "string" ? payload.name : undefined,
    };
  } catch (error) {
    // Google's keys could not be fetched: not the person's fault.
    if (error instanceof TypeError) throw error;
    const code = (error as { code?: string }).code;
    if (code === "ERR_JWKS_TIMEOUT" || code === "ERR_JOSE_GENERIC") throw error;
    return null;
  }
}
