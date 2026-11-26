import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://alsc001.github.io",
  outDir: "./docs",
  build: { format: "file", inlineStylesheets: "always" },
  devToolbar: { enabled: false },
});
