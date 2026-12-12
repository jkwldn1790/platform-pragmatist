import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import config from "./src/config/config.json";

export default defineConfig({
  site: config.site.base_url,
  base: config.site.base_path,
  trailingSlash: config.site.trailing_slash ? "always" : "never",
  markdown: { syntaxHighlight: "prism" },
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'self'",
        "img-src 'self' data:",
        "media-src 'self' https://www.w3schools.com",
        "frame-src https://www.youtube-nocookie.com",
      ],
    },
  },
  vite: {
    build: { assetsInlineLimit: 0 },
    plugins: [
      tailwindcss(),
      {
        name: "local-theme",
        configureServer(server) {
          const theme = resolve("src/config/theme.json");
          server.watcher.add(theme);
          server.watcher.on("change", (file) => {
            if (file === theme) execFileSync(process.execPath, ["scripts/themeGenerator.js"]);
          });
        },
      },
    ],
  },
  integrations: [react(), sitemap(), mdx()],
});
