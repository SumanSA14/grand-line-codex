import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The frontend talks to the FastAPI backend through a dev proxy, so the app
// can fetch same-origin `/api/...` with no CORS concerns.
export default defineConfig({
  plugins: [react()],
  // Ensure a single React instance across three.js / R3F (good hygiene that
  // avoids dev-server "Invalid hook call / more than one copy of React").
  resolve: {
    dedupe: ["react", "react-dom", "@react-three/fiber", "three"],
  },
  server: {
    port: 5175,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
      },
    },
  },
});
