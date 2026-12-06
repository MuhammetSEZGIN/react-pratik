import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  cacheDir:
    process.env.BISIKLET_AGI_E2E_SERVER === "1"
      ? "node_modules/.vite-bisiklet-agi-e2e"
      : undefined,
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "chart-rendering",
              test: /[\\/]node_modules[\\/]zrender[\\/]/,
            },
            {
              name: "chart-components",
              test: /[\\/]node_modules[\\/]echarts[\\/]lib[\\/]chart[\\/]/,
              priority: 1,
            },
            {
              name: "chart-core",
              test: /[\\/]node_modules[\\/]echarts[\\/]/,
            },
          ],
        },
      },
    },
  },
  preview: {
    headers: {
      "Content-Security-Policy": [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob:",
        "font-src 'self'",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ].join("; "),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/tests/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
