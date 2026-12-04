import { fileURLToPath } from "node:url";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";
const root = fileURLToPath(new URL(".", import.meta.url));

export default function config(phase) {
  return {
    outputFileTracingRoot: root,
    images: { qualities: [75, 80, 82] },
    // Keep a live dev server's chunks separate from production builds.
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
  };
}
