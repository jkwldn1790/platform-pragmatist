import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const files = readdirSync("dist", { recursive: true });
for (const file of files.filter((file) => file.endsWith(".css"))) {
  assert.doesNotMatch(readFileSync(`dist/${file}`, "utf8"), /data:font\//, file);
}
const pages = files.filter((file) => file.endsWith(".html"));
assert(pages.includes("index.html"));
for (const page of pages) {
  const html = readFileSync(`dist/${page}`, "utf8");
  const policy = html.match(/http-equiv="content-security-policy" content="([^"]+)"/i)?.[1];
  assert(policy, `Missing CSP on ${page}`);
  assert.match(policy, /script-src 'self'/);
  assert.doesNotMatch(policy, /'unsafe-(inline|eval)'/);
  assert(!html.includes("data:font/"), `Inline font on ${page}`);
  assert.match(policy, /object-src 'none'/);
}
const nginx = readFileSync("config/nginx/nginx.conf", "utf8");
const netlify = readFileSync("netlify.toml", "utf8");
for (const header of [
  "Content-Security-Policy", "Strict-Transport-Security", "Referrer-Policy",
  "Permissions-Policy", "X-Content-Type-Options", "X-Frame-Options",
]) {
  const value = netlify.match(new RegExp(`^${header} = "(.+)"$`, "m"))?.[1];
  assert(value && nginx.includes(`add_header ${header} "${value}" always;`),
    `Missing or inconsistent ${header}`);
}
console.log(`Verified CSP on ${pages.length} pages and matching deployment headers.`);
