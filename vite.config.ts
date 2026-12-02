import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: "/sup/", // needed for GH Pages deploy
  server: {
    // Dexie Cloud only accepts whitelisted origins (http://localhost:5173).
    // Fail loudly if the port is taken instead of silently using 5174, where
    // sync would fail with a confusing error.
    port: 5173,
    strictPort: true,
  },
});
