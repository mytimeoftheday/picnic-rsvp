import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

// True only if the browser sent the host password. Any username is accepted.
// With no password configured (or a very short one), nobody gets in.
export function isHost(authorization: string | null): boolean {
  const password = process.env.HOST_PASSWORD;
  if (!password || password.length < 12 || !authorization?.startsWith("Basic ")) return false;
  const decoded = Buffer.from(authorization.slice(6), "base64").toString("utf8");
  const colon = decoded.indexOf(":");
  if (colon < 0) return false;
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(decoded.slice(colon + 1)), hash(password));
}
