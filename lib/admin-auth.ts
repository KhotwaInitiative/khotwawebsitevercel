import "server-only";

import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

/** The team password for /admin. Set ADMIN_PASSWORD in Vercel. Without it the panel stays locked. */
const password = process.env.ADMIN_PASSWORD || "";

export const ADMIN_COOKIE = "khotwa_admin";
export const ADMIN_SESSION_SECONDS = 60 * 60 * 12;
export const isAdminConfigured = password.length >= 8;

const sign = (value: string) => createHmac("sha256", password).update(value).digest("hex");

const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export function isCorrectPassword(candidate: string) {
  if (!isAdminConfigured) return false;
  // Compare digests so the check takes the same time whatever the length.
  return safeEqual(sign(`pw:${candidate}`), sign(`pw:${password}`));
}

/** Cookie value: expiry time plus a signature only the server can produce. */
export function createSessionValue() {
  const expires = Date.now() + ADMIN_SESSION_SECONDS * 1000;
  return `${expires}.${sign(`session:${expires}`)}`;
}

export function isValidSessionValue(value: string | undefined) {
  if (!isAdminConfigured || !value) return false;
  const [expires, signature] = value.split(".");
  if (!expires || !signature || !/^\d+$/.test(expires)) return false;
  if (Number(expires) < Date.now()) return false;
  return safeEqual(signature, sign(`session:${expires}`));
}

export async function isAdminSignedIn() {
  const store = await cookies();
  return isValidSessionValue(store.get(ADMIN_COOKIE)?.value);
}
