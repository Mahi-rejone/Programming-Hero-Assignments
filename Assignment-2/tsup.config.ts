import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/server.ts"],
  format: ["esm"],
  target: "esnext",
  platform: "node",
  outDir: "dist",
  clean: true,
  bundle:true,
  sourcemap: true,
  splitting: false,
    banner:{
        js:`
        import {createRequire } from 'module';
        const require = createRequire(import.meta.url);
        `,
    },
});
