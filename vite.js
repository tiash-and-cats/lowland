import { buildFileSource, processHtmlSource } from "./builder.js";

export default function lowland() {
  return {
    name: "vite-plugin-lowland",
    
    enforce: "pre",

    // automatically injects the necessary JSX parser hints for Vite's scanner 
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

    async transform(code, id) {
      if (!id.endsWith(".jsx")) return null;

      const result = await buildFileSource(
        id,
        code,
        { sourceMaps: true }
      );

      return {
        code: result.code,
        map: result.map,
      };
    },
  };
}