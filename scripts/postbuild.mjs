// Cross-platform postbuild: copy static assets + public into the
// standalone server directory (replacement for `cp -r`, which fails on Windows).
// Only copies when Next produced a standalone output (.next/standalone),
// so plain `next build` runs without errors too.
import { cpSync, existsSync } from "node:fs";
import { join } from "node:path";

const standalone = join(".next", "standalone");
if (!existsSync(standalone)) {
  console.log("[postbuild] no standalone output — skipping copy");
  process.exit(0);
}

const staticDir = join(".next", "static");
if (existsSync(staticDir)) {
  cpSync(staticDir, join(standalone, ".next", "static"), { recursive: true });
}
if (existsSync("public")) {
  cpSync("public", join(standalone, "public"), { recursive: true });
}
console.log("[postbuild] standalone server ready at .next/standalone/server.js");
