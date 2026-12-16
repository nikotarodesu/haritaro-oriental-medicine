import { createDecipheriv } from "node:crypto";
import envelopes from "./envelope.json";

export const dynamic = "force-dynamic";
const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  "X-Content-Type-Options": "nosniff",
};
function missing() {
  return new Response(null, {status:404, headers});
}
export function GET() { return missing(); }

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded") ||
      Number(request.headers.get("content-length") || Infinity) > 128) return missing();
  try {
    const fields = new URLSearchParams(await request.text());
    const key = fields.get("key");
    const envelope = fields.get("role") === "review" ? envelopes.review : envelopes.owner;
    if (!key || !/^[a-f0-9]{64}$/.test(key)) return missing();
    const cipher = createDecipheriv("aes-256-gcm", Buffer.from(key,"hex"), Buffer.from(envelope.iv,"hex"));
    cipher.setAuthTag(Buffer.from(envelope.tag,"hex"));
    const page = Buffer.concat([cipher.update(Buffer.from(envelope.data,"base64")), cipher.final()]);
    return new Response(page.toString("utf8"), {headers:{...headers,"Content-Type":"text/html; charset=utf-8"}});
  } catch {
    return missing();
  }
}

