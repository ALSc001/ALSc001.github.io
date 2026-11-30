import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://alsc001.github.io",
  outDir: "./dist",
  build: { format: "file", inlineStylesheets: "always" },
  devToolbar: { enabled: false },
});
