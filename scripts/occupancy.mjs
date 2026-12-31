// Runs at the end of "npm run build", after csp.mjs. Writes www/occupancy.html: the same page as index.html with
// data-only="occ", which shows the owner's Current occupancy alone. It has its own name, icon and manifest.
// It is generated, never edited by hand. The inline scripts stay the same, so the security policy stays valid.
import { readFileSync, writeFileSync } from "node:fs";
const at = f => new URL("../www/" + f, import.meta.url);
let html = readFileSync(at("index.html"), "utf8");
const swap = (a, b) => { if (html.split(a).length !== 2) throw new Error("occupancy: not found once: " + a); html = html.replace(a, () => b); };
swap('<html lang="en">', '<html lang="en" data-only="occ">');
swap("<title>GB Report App</title>", "<title>Occupancy</title>");
swap('href="manifest.webmanifest">', 'href="occupancy.webmanifest">');
swap('href="icons/apple-touch-icon.png?v=2"', 'href="icons/occupancy-180.png"');
swap('href="icons/favicon-48.png?v=2"', 'href="icons/occupancy-96.png"');
swap('sizes="48x48"', 'sizes="96x96"');
swap('href="icons/icon-192.png?v=2"', 'href="icons/occupancy-192.png"');
swap('name="apple-mobile-web-app-title" content="GB Report"', 'name="apple-mobile-web-app-title" content="Occupancy"');
writeFileSync(at("occupancy.html"), html);
console.log("occupancy: page written");
