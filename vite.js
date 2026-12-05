import { buildFileSource, processHtmlSource } from "./builder.js";

export default function lowland() {
  return {
    name: "vite-plugin-lowland",
    
    enforce: "pre",

    // Automatically injects the necessary JSX parser hints for Vite's scanner 
    // so the user never has to touch their vite.config.js beyond adding the plugin.
    config() {
      return {
        optimizeDeps: {
          rolldownOptions: {
            transform: {
              jsx: 'preserve',
            },
          },
        },
      };
    },

    // Your custom builder handles the actual source transformation
    async transform(code, id) {
      if (!id.endsWith(".jsx")) return null;

      const result = await buildFileSource(id, code, { sourceMaps: "inline" });
      return {
        code: result.code,
        map: result.map,
      };
    },
  };
}