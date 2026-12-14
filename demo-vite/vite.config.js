import { defineConfig } from "vite";
import lowland from "@tiash-and-cats/lowland/vite.js";
import path from "path";

export default defineConfig({
  resolve: {
    preserveSymlinks: true,
  },
  plugins: [
    lowland(),
    {
      name: "some-very-hacky-stuff-to-fix-symlinks",

      configureServer(server) {
        const file = path.resolve("../demo/src/counter.jsx");

        server.watcher.add(file);

        server.watcher.on("change", changed => {
          if (changed === file) {
            server.moduleGraph.getModuleByUrl("/src/counter.jsx").then(mod => {
              if (mod) {
                server.moduleGraph.invalidateModule(mod);
              }

              server.ws.send({
                type: "full-reload"
              });
            });
          }
        });
      }
    }
  ],
});