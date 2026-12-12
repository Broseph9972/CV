import { defineConfig } from "astro/config";

export default defineConfig({
  // Pages sets this to /CV for github.io and an empty path for josephs.cv.
  base: process.env.PAGES_BASE || "/",
  integrations: [{
    name: "font-playground",
    hooks: {
      "astro:config:setup"({ command, injectRoute }) {
        if (command === "dev" || process.env.INCLUDE_PLAYGROUND === "true") {
          injectRoute({ pattern: "/playground", entrypoint: "./dev/playground.astro" });
        }
      },
    },
  }],
});
