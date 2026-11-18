import "server-only";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export function hashPasscode(passcode: string): string {
  const salt = randomBytes(16).toString("hex");
  return `scrypt:${salt}:${scryptSync(passcode, salt, 64).toString("hex")}`;
}

export function verifyPasscode(passcode: string, stored: string): boolean {
  if (!/^scrypt:[a-f0-9]{32}:[a-f0-9]{128}$/.test(stored)) return false;
  const [, salt, expected] = stored.split(":");
  return timingSafeEqual(scryptSync(passcode, salt, 64), Buffer.from(expected, "hex"));
}
