import handler from "vinext/server/fetch-handler";
export * from "vinext/server/fetch-handler";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.hostname === "haritaro.jp") {
      url.hostname = "www.haritaro.jp";
      url.protocol = "https:";
      return Response.redirect(url.href, 308);
    }
    const portrait = url.pathname === "/_next/image" &&
      /^\/illustrations\/(hegu|lr3|st36|pc6)-ink\.webp$/.exec(url.searchParams.get("url") || "");
    const width = Number(url.searchParams.get("w"));
    if (portrait && [32, 48, 64, 96, 128, 256, 384, 640, 750, 828].includes(width) &&
        ["GET", "HEAD"].includes(request.method) && request.headers.get("Accept")?.includes("image/avif")) {
      const asset = new URL("/illustrations/responsive/" + portrait[1] + "-" + width + ".avif", url);
      const result = await env.ASSETS.fetch(new Request(asset, request));
      if (result.ok || result.status === 304) {
        const image = new Response(result.body, result);
        image.headers.set("Vary", "Accept");
        image.headers.set("Cache-Control", "public, max-age=86400");
        return image;
      }
    }
    const response = await handler.fetch(request, env, ctx);
    if (!url.hostname.endsWith(".workers.dev")) return response;
    const preview = new Response(response.body, response);
    preview.headers.set("X-Robots-Tag", "noindex, nofollow");
    return preview;
  }
};
