import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/react-pdf") || id.includes("node_modules/pdfjs-dist")) {
            return "pdf";
          }
          if (id.includes("node_modules/docx-preview")) {
            return "docx";
          }
          if (id.includes("node_modules/gsap") || id.includes("node_modules/@gsap")) {
            return "motion";
          }
          if (id.includes("node_modules/react") || id.includes("node_modules/react-dom")) {
            return "react-core";
          }
          if (id.includes("node_modules/react-router-dom")) {
            return "router";
          }
        },
      },
    },
  },
});
