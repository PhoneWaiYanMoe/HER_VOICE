// Starts Vitest with a normalised project path.
//
// On Windows, a working directory with a lowercase drive letter ("e:\…", which
// VS Code terminals can give) makes Vitest 5 load its runner twice, once per
// spelling of the path, and every suite fails with "Cannot read properties of
// undefined (reading 'config')". Starting Vitest through an upper-case path
// avoids it. On other systems this is a plain pass-through.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const fix = (p) => (process.platform === "win32" ? p.replace(/^[a-z]:/, (d) => d.toUpperCase()) : p);
const root = fix(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."));
const bin = path.join(root, "node_modules", "vitest", "vitest.mjs");

const result = spawnSync(process.execPath, [bin, ...process.argv.slice(2)], { cwd: root, stdio: "inherit" });
process.exit(result.status ?? 1);
