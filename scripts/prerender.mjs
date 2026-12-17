#!/usr/bin/env node
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import React from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist", "client");
const vite = await createServer({
  root,
  plugins: [{
    name: "static-motion-for-prerender",
    enforce: "pre",
    resolveId(source) {
      if (source === "motion/react") return path.join(root, "scripts", "prerender-motion.mjs");
    },
  }],
  // Keep Motion inside Vite's SSR transform pipeline so the prerender-only
  // shim removes initial hidden styles from the HTML sent to crawlers.
  ssr: { noExternal: ["motion"] },
  optimizeDeps: { noDiscovery: true, include: [], entries: [] },
  // SSR runs inside the build script, so it does not need a live HMR socket.
  // Disabling it also avoids conflicts with the user's local preview server.
  server: { middlewareMode: true, ws: false, hmr: false, preTransformRequests: false },
  appType: "custom",
  logLevel: "error",
});

async function prerender(Component, filename, manifest) {
  const body = renderToString(React.createElement(Component)).replace(/\/(src\/assets\/[^"\s<>]+)/g, (url, asset) => {
    const built = manifest[asset]?.file;
    if (!built) throw new Error(`Missing built asset for prerender: ${asset}`);
    return `/${built}`;
  });
  const indexFile = path.join(dist, filename);
  const index = await readFile(indexFile, "utf8");
  // Leave scripts after the mount point intact, including the homepage WebMCP script.
  const mount = /<div id="root">[\s\S]*?<\/div>(?=\s*<(?:script\b|\/body>))/;
  if (!mount.test(index)) throw new Error(`Missing root mount point in ${filename}`);
  await writeFile(indexFile, index.replace(mount, () => `<div id="root">${body}</div>`));
  console.log(`Prerendered dist/client/${filename} (${body.length} characters)`);
}

try {
  const manifest = JSON.parse(await readFile(path.join(dist, ".vite", "manifest.json"), "utf8"));
  const { App } = await vite.ssrLoadModule("/src/App.jsx");
  const { ServicesPage } = await vite.ssrLoadModule("/src/servicos/ServicesPage.jsx");
  await prerender(ServicesPage, "index.html", manifest);
  await prerender(App, "portfolio/index.html", manifest);
} finally {
  await vite.close();
}
