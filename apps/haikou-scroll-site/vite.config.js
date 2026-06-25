import { defineConfig } from "vite";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectDir = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  publicDir: resolve(projectDir, "../../assets"),
  server: {
    host: "127.0.0.1",
  },
});
