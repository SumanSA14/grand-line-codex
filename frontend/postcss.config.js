import path from "path";
import { fileURLToPath } from "url";

// Resolve the Tailwind config relative to THIS file so the build works no
// matter what the process cwd is (the preview launcher runs node from a
// different directory than the project root).
const here = path.dirname(fileURLToPath(import.meta.url));

export default {
  plugins: {
    tailwindcss: { config: path.join(here, "tailwind.config.js") },
    autoprefixer: {},
  },
};
