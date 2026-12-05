import { defineConfig } from "vite";
import lowland from "@tiash-and-cats/lowland/vite.js";

export default defineConfig({
  resolve: {
    preserveSymlinks: true,
  },
  plugins: [lowland()]
});