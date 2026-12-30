// Reads a whole Firestore collection over REST, straight from the server.
// Unlike the normal listeners this keeps NOTHING on the device (no IndexedDB copy), which is required for the
// owner-only QR summaries: a shared branch iPad must never hold them after the owner signs out.
export const plain = v => {
  if ("mapValue" in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, plain(x)]));
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(plain);
  if ("integerValue" in v || "doubleValue" in v) return Number(v.integerValue ?? v.doubleValue);
  if ("booleanValue" in v) return v.booleanValue;
  return v.stringValue ?? v.timestampValue ?? null;
};
export async function listPrivate(root, name, token) {
  const out = [];
  let page = "";
  do {
    const r = await fetch(`${root}/${name}?pageSize=300${page ? "&pageToken=" + encodeURIComponent(page) : ""}`, { cache: "no-store", headers: { Authorization: "Bearer " + token } });
    if (!r.ok) throw { code: r.status === 403 ? "permission-denied" : "unavailable" };
    const j = await r.json();
    for (const d of j.documents || []) out.push(Object.defineProperty(plain({ mapValue: { fields: d.fields } }), "savedAt", { value: d.updateTime || null })) /* server's own save time; hidden, so it is not part of the data */;
    page = j.nextPageToken || "";
  } while (page);
  return out;
}
