import { defineConfig, loadEnv } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";
import { createHash } from "node:crypto";
import { patchCssModules } from "vite-css-modules";
import path from "node:path";

const publicAds = loadEnv("production", process.cwd(), "ADSENSE_");
export default defineConfig({
  define: Object.fromEntries(
    ["ADSENSE_ENABLED", "ADSENSE_ARTICLE_SLOT_ID", "ADSENSE_PUBLISHER_ID"].map(key =>
      ["process.env." + key, JSON.stringify(publicAds[key] ?? "")]
    )
  ),
  plugins: [
    patchCssModules({ exportMode: "default" }),
    vinext(),
    cloudflare({
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
    }),
  ],
  css: {
    modules: {
      generateScopedName(name: string, filename: string) {
        const relativePath = path.relative(import.meta.dirname, filename.replace(/\?.*$/, "")).replaceAll("\\", "/");
        return `_${name}_${createHash("sha256").update(relativePath).digest("hex").slice(0, 7)}`;
      },
    },
  },
});
