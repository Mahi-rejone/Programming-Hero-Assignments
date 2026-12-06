import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/server.ts", "src/app.ts"],
  format: ["esm"],
  target: "esnext",
  platform: "node",
  outDir: "dist",
  clean: true,
  bundle: true,
  sourcemap: true,
  splitting: false,
});
