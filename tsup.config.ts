import { defineConfig } from "tsup";

// Utils are plain TypeScript and safe on the server. Hooks and components are
// client-only, so their bundles carry a "use client" banner for Next.js RSC.
export default defineConfig([
  {
    entry: { "utils/index": "src/utils/index.ts" },
    format: ["esm", "cjs"],
    dts: true,
    clean: true,
    sourcemap: true,
    treeshake: true,
  },
  {
    entry: {
      index: "src/index.ts",
      "hooks/index": "src/hooks/index.ts",
      "components/index": "src/components/index.ts",
    },
    format: ["esm", "cjs"],
    dts: true,
    sourcemap: true,
    external: ["react", "react-dom"],
    splitting: false,
    banner: { js: '"use client";' },
  },
  // Bundles styles.css with every component's own CSS file it @imports.
  { entry: { styles: "src/styles.css" } },
]);
