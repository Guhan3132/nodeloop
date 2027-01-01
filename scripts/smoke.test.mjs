// Smoke test of the production build: start the server and check the pages, headers and files that matter.
// Run `npm run build` first, then `npm run test:smoke`.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { after, before, test } from "node:test";

const PORT = 3199;
const base = `http://localhost:${PORT}`;
const root = process.cwd();
const slugs = readdirSync(join(root, "src/registry"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
// What this release ships, read from `available` in src/registry/index.ts. The other patterns are upcoming:
// their pages load and are in the sitemap (their guidance is readable), but they are not in the registry.
const available = JSON.parse(readFileSync(join(root, "src/registry/index.ts"), "utf8").match(/export const available: string\[\] = (\[[^\]]*\])/)[1]);
let server;

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(base)).ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("server did not start in 30s");
}

before(async () => {
  server = spawn(process.execPath, [join(root, "node_modules/next/dist/bin/next"), "start", "-p", String(PORT)], { stdio: "ignore" });
  await waitForServer();
});
after(() => server?.kill());

const get = (path) => fetch(base + path);

test("the main pages load with the site name in the title", async () => {
  for (const path of ["/", "/about", "/get-started", "/tokens", "/customize"]) {
    const res = await get(path);
    assert.equal(res.status, 200, path);
    assert.match(await res.text(), /<title>[^<]*Nodeloop/, `${path} title`);
  }
});

test("every upcoming pattern page loads", async () => {
  for (const slug of slugs.filter((s) => !available.includes(s))) assert.equal((await get(`/components/${slug}`)).status, 200, slug);
});

test("every released pattern page loads, names itself and has its own social image", async () => {
  for (const slug of available) {
    const res = await get(`/components/${slug}`);
    assert.equal(res.status, 200, slug);
    const html = await res.text();
    assert.match(html, new RegExp(`/components/${slug}/opengraph-image`), `${slug} og:image`);
    assert.match(html, /<link rel="canonical"/, `${slug} canonical`);
    const img = await get(`/components/${slug}/opengraph-image`);
    assert.equal(img.headers.get("content-type"), "image/png", `${slug} image type`);
  }
});

test("security headers are sent", async () => {
  const res = await get("/");
  assert.match(res.headers.get("content-security-policy") ?? "", /default-src 'self'/);
  assert.equal(res.headers.get("x-frame-options"), "DENY");
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
  assert.match(res.headers.get("strict-transport-security") ?? "", /max-age=/);
  assert.match(res.headers.get("permissions-policy") ?? "", /microphone=\(self\)/);
  assert.equal(res.headers.get("x-powered-by"), null);
});

test("the registry is served with CORS and every item installs from its URL", async () => {
  const index = await (await get("/r/registry.json")).json();
  const patterns = index.items.filter((i) => !i.name.startsWith("theme-"));
  assert.deepEqual(patterns.map((i) => i.name).sort(), [...available].sort());
  assert.ok(index.items.some((i) => i.name === "theme-brand"), "theme-brand listed");
  for (const item of patterns) {
    const res = await get(`/r/${item.name}.json`);
    assert.equal(res.status, 200, item.name);
    assert.equal(res.headers.get("access-control-allow-origin"), "*");
    assert.ok((await res.json()).files[0].content.length > 100, `${item.name} has content`);
  }
  assert.equal((await get("/r/checksums.txt")).status, 200);
});

test("search and sharing files exist and list every pattern", async () => {
  const sitemap = await (await get("/sitemap.xml")).text();
  for (const slug of slugs) assert.ok(sitemap.includes(`/components/${slug}<`), `${slug} in sitemap`);
  assert.match(await (await get("/robots.txt")).text(), /Sitemap:/);
  assert.match(await (await get("/.well-known/security.txt")).text(), /Contact:/);
  assert.equal((await get("/opengraph-image")).headers.get("content-type"), "image/png");
});

test("upcoming pattern pages are indexable and show their guidance", async () => {
  const upcoming = slugs.find((s) => !available.includes(s));
  if (!upcoming) return;
  const html = await (await get(`/components/${upcoming}`)).text();
  assert.doesNotMatch(html, /<meta name="robots" content="[^"]*noindex/, `${upcoming} is not noindex`);
  assert.match(html, /\(upcoming\)/, "title says upcoming");
  assert.match(html, /Readable now/, "guidance is shown");
});

test("an unknown page is a 404, not a crash", async () => {
  assert.equal((await get("/components/does-not-exist")).status, 404);
});

test("the pinned release for this version is served and matches the latest", async (t) => {
  const { existsSync, readFileSync } = await import("node:fs");
  const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  // Between releases the version is bumped before it is frozen, so there is nothing pinned yet.
  if (!existsSync(join(root, `public/r/v${version}`))) return t.skip(`v${version} is not frozen yet`);
  const pinned = await get(`/r/v${version}/approval-step.json`);
  const latest = await get("/r/approval-step.json");
  assert.equal(pinned.status, 200, `/r/v${version}/approval-step.json`);
  assert.equal(await pinned.text(), await latest.text());
});

test("the removed Playground page sends visitors to Approval", async () => {
  const res = await fetch(`${base}/playground`, { redirect: "manual" });
  assert.ok([301, 308].includes(res.status), `status ${res.status}`);
  assert.match(res.headers.get("location") ?? "", /\/components\/approval-step$/);
  assert.ok(!(await (await get("/sitemap.xml")).text()).includes("/playground"), "not in the sitemap");
});

test("old pattern pages redirect to the pattern that now holds them", async () => {
  const page = await fetch(`${base}/components/voice-input`, { redirect: "manual" });
  assert.ok([301, 308].includes(page.status), `page status ${page.status}`);
  assert.match(page.headers.get("location") ?? "", /\/components\/prompt-composer$/);
});
