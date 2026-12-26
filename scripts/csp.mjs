// Runs at the end of "npm run build". Writes a Content-Security-Policy into www/index.html and www/staff.html:
// the browser then refuses every script that is not one of our own files or one of the exact
// inline scripts below (matched by SHA-256), and refuses to send data anywhere except Firebase.
// The tag is rebuilt on every run, so editing index.html needs no extra step.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const TAG = /<meta http-equiv="Content-Security-Policy"[^>]*>\n?/g;
for (const name of ["index.html", "staff.html"]) {
  const FILE = new URL("../www/" + name, import.meta.url);
  let html = readFileSync(FILE, "utf8").replace(TAG, "");

  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  if (!inline.length) throw new Error(`csp: no inline script found in ${name}`);
  if (/<script[^>]+src=["']?https?:/i.test(html)) throw new Error(`csp: ${name} loads a script from another site; put it in www/vendor`);
  const hashes = inline.map(s => `'sha256-${createHash("sha256").update(s, "utf8").digest("base64")}'`);

  const policy = [
    "default-src 'none'",
    `script-src 'self' ${hashes.join(" ")}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    "img-src 'self' data: blob:",
    "connect-src 'self' https://firestore.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com",
    "manifest-src 'self'",
    "worker-src 'self'",
    "base-uri 'none'",
    "form-action 'none'"
  ].join("; ");
  const mark = '<meta charset="utf-8">\n';
  if (!html.includes(mark)) throw new Error("csp: charset tag not found");
  html = html.replace(mark, () => `${mark}<meta http-equiv="Content-Security-Policy" content="${policy}">\n`);
  writeFileSync(FILE, html);
  console.log(`csp ${name}: ${hashes.length} inline scripts allowed`);
}
