import { createDecipheriv, createHash, createHmac } from "node:crypto";
import type { NextRequest } from "next/server";
import devices from "./devices.json";

export const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
  "X-Content-Type-Options": "nosniff",
  "Content-Type": "text/html; charset=utf-8",
};

type Role = keyof typeof devices;
const cookieName = "__Secure-ht-read";
export function deviceCookie(role?: Role, key?: string) {
  const value = key ? role + "." + createHmac("sha256", Buffer.from(key,"hex")).update("reading-room-device-v1").digest("hex") : "";
  return cookieName + "=" + value + "; Path=/reading-room; Max-Age=" + (key ? 2592000 : 0) + "; Secure; HttpOnly; SameSite=Strict";
}
export function registered(request: NextRequest) {
  const [role, secret] = (request.cookies.get(cookieName)?.value || "").split(".");
  if ((role !== "owner" && role !== "review") || !/^[a-f0-9]{64}$/.test(secret || "")) return null;
  return {role: role as Role, secret};
}
export function unlock(request: NextRequest) {
  const device = registered(request);
  if (!device) return null;
  const entry = devices[device.role];
  const wrapping = createHash("sha256").update(device.secret).digest();
  const decipher = createDecipheriv("aes-256-gcm", wrapping, Buffer.from(entry.iv,"hex"));
  decipher.setAuthTag(Buffer.from(entry.tag,"hex"));
  return {role:device.role, key:Buffer.concat([decipher.update(Buffer.from(entry.data,"hex")),decipher.final()]).toString("hex")};
}


