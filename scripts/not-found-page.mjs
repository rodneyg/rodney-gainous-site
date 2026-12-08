import { copyFileSync, existsSync } from "node:fs";
import path from "node:path";

// Vercel and GitHub Pages serve dist/404.html, with a 404 status, for any path
// that has no file. Copying the app shell there lets React Router show the
// site's own NotFound page instead of the host's plain text error.
export function notFoundPage() {
  let outDir = "dist";
  return {
    name: "not-found-page",
    apply: "build",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const shell = path.join(outDir, "index.html");
      if (!existsSync(shell)) return;
      copyFileSync(shell, path.join(outDir, "404.html"));
    },
  };
}
