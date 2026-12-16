import { createDecipheriv } from "node:crypto";
import type { NextRequest } from "next/server";
import envelopes from "./envelope.json";
import { deviceCookie, headers, unlock } from "./access";

export const dynamic = "force-dynamic";
function missing() {
  return new Response(null, {status:404, headers});
}
export function GET() { return missing(); }

export async function POST(request: NextRequest) {
  if (!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded") ||
      Number(request.headers.get("content-length") || Infinity) > 128) return missing();
  const fields = new URLSearchParams(await request.text());
  const shortcut = fields.get("enter") === "1";
  if (shortcut || fields.has("forget")) {
    if (request.headers.get("sec-fetch-site") !== "same-origin") return missing();
    if (fields.has("forget")) return new Response(null, {status:303, headers:{...headers,"Set-Cookie":deviceCookie(), Location:"/"}});
  }
  try {
    const access = shortcut ? unlock(request) : null;
    if (shortcut && !access) return new Response('<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>はり太郎</title><main style="max-width:30em;margin:15vh auto;padding:24px;line-height:2;color:#16453f"><h1>初回のブラウザ登録</h1>専用入口のファイルをこのブラウザで開き、「このブラウザを30日間登録する」を選んでください。<p><a href="/">トップへ戻る</a></p></main></html>', {status:403,headers});
    const role = access?.role || (fields.get("role") === "review" ? "review" : "owner");
    const key = access?.key || fields.get("key");
    const envelope = envelopes[role];
    if (!key || !/^[a-f0-9]{64}$/.test(key)) return missing();
    const cipher = createDecipheriv("aes-256-gcm", Buffer.from(key,"hex"), Buffer.from(envelope.iv,"hex"));
    cipher.setAuthTag(Buffer.from(envelope.tag,"hex"));
    const page = Buffer.concat([cipher.update(Buffer.from(envelope.data,"base64")), cipher.final()]);
    const out = new Headers(headers);
    out.set("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
    const enroll = !shortcut && fields.get("remember") === "1";
    if (enroll) out.set("Set-Cookie", deviceCookie(role,key));
    const exit = '<form method="post" action="/reading-room"><button name="forget" value="1">このブラウザの登録を解除して閉じる</button></form>';
    const html = page.toString("utf8");
    return new Response(shortcut || enroll ? html.replace("</footer>", exit + "</footer>") : html, {headers:out});
  } catch {
    return missing();
  }
}
