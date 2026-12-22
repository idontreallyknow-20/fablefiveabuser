#!/usr/bin/env node
// Builds Orbit as plain files in out/, for hosts with no server such as GitHub Pages.
//   NEXT_PUBLIC_APP_URL=https://name.github.io/orbit npm run build:static
// API routes and middleware need a server, so the build runs in a copy of the project without them.
// src/lib/api.ts answers for the routes that are missing.
import { cpSync, existsSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const work = path.join(root, ".static-build");
const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "https://idontreallyknow-20.github.io/orbit").replace(/\/+$/, "");
const basePath = new URL(appUrl).pathname.replace(/\/$/, "");
const skip = new Set(["src/app/api", "src/middleware.ts", "src/lib/supabase/admin.ts", "src/lib/supabase/server.ts", "src/lib/google/server.ts", "src/lib/spotify/server.ts", "src/lib/env.ts"]);

rmSync(work, { recursive: true, force: true });
mkdirSync(work);
for (const name of ["src", "public", "next-env.d.ts", "package.json", "postcss.config.mjs", "tsconfig.json", ".env.production"]) {
  if (existsSync(path.join(root, name))) cpSync(path.join(root, name), path.join(work, name), { recursive: true, filter: (src) => !skip.has(path.relative(root, src)) });
}
symlinkSync(path.join(root, "node_modules"), path.join(work, "node_modules"), "dir");
writeFileSync(path.join(work, "next.config.mjs"), `export default ${JSON.stringify({ output: "export", basePath, images: { unoptimized: true }, turbopack: { root } })};\n`);
// The front page of the static copy is the preview: a visitor has no account to be sent to.
writeFileSync(path.join(work, "src/app/page.tsx"), 'import Layout from "./preview/layout";\nimport Preview from "./preview/page";\nexport { metadata } from "./preview/layout";\nexport default function Home() {\n  return <Layout><Preview /></Layout>;\n}\n');

execFileSync("node", [path.join(root, "node_modules/next/dist/bin/next"), "build"], {
  cwd: work,
  stdio: "inherit",
  env: { ...process.env, NEXT_PUBLIC_STATIC_HOST: "1", NEXT_PUBLIC_BASE_PATH: basePath, NEXT_PUBLIC_APP_URL: appUrl },
});

rmSync(path.join(root, "out"), { recursive: true, force: true });
cpSync(path.join(work, "out"), path.join(root, "out"), { recursive: true });
rmSync(work, { recursive: true, force: true });
console.log(`static site for ${appUrl} written to out/`);
