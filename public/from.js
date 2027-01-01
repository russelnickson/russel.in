// Visits from a tagged link: ?utm_source=linkedin&utm_medium=post&utm_campaign=launch, or the short ?from=whatsapp our own shared links use.
// Sends the tags and the page, nothing else, then takes the tags out of the address. So a reload isn't counted twice, and a link copied from here doesn't carry them on.
// Runs before the app, and leaves every other part of the address alone.
const u = new URL(location.href), [hash, after = ""] = u.hash.split("?"); // some tools add ?utm_… after the #
const inHash = new URLSearchParams(hash.slice(1)), late = new URLSearchParams(after), ours = /^(utm_\w+|from)$/;
const all = Object.fromEntries([...inHash, ...late, ...u.searchParams].filter(([k]) => ours.test(k)));
if (Object.keys(all).length) {
  for (const k of [...u.searchParams.keys()]) if (ours.test(k)) u.searchParams.delete(k);
  u.hash = hash.slice(1).split("&").filter((p) => !ours.test(p.split("=")[0])).join("&");
  history.replaceState(null, "", u.pathname + u.search + u.hash);
  const source = all.utm_source || all.from;
  if (source) fetch("/api/from", { method: "POST", keepalive: true, headers: { "content-type": "application/json" }, body: JSON.stringify({ page: u.pathname, source, medium: all.utm_medium || (all.from ? "share" : ""), campaign: all.utm_campaign || "" }) }).catch(() => {});
}
