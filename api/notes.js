/* Publish, edit, delete. Each is one commit on main: content/notes.js (the list), content/notes/<slug>.json (the text), its pictures. */
const { OWNER, REPO, BRANCH, AUTHOR, Fail, auth, readBody, gh, send, handler } = require('./_lib');
const R = `/repos/${OWNER}/${REPO}`, LIST = 'content/notes.js', HEAD = 'window.BIP_NOTES = ';
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/, IMG = /^content\/notes\/img\/([a-z0-9-]+)\/([0-9a-f]{40})\.(jpg|png|gif|webp)$/;
const KINDS = /^([ABC]-[1-5]|D-[1-5]|E-[1-6]|F-[12]|[GHX]-[1-3]|I-[12]|J-1)$/;  /* assets/blocks.js */
const TYPES = ['Study note', 'Essay', 'Process'];
const str = (v, max) => { if (typeof v !== 'string' || v.length > max) throw new Fail(400, 'field'); return v.trim(); };
const js = o => JSON.stringify(o, null, 1).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

function check(b) {
  const slug = str(b.slug, 80); if (!SLUG.test(slug)) throw new Fail(400, 'slug');
  const title = str(b.title, 200); if (!title) throw new Fail(400, 'title');
  if (!TYPES.includes(b.type)) throw new Fail(400, 'field');
  const topics = (Array.isArray(b.topics) ? b.topics : []).slice(0, 8).map(t => str(t, 20)).filter(Boolean);
  const kst = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  if (!/^\d{4}-\d\d-\d\d$/.test(b.date) || Number.isNaN(Date.parse(b.date)) || b.date > kst) throw new Fail(400, 'date');
  const images = (Array.isArray(b.images) ? b.images : []).slice(0, 100).map(p => { const m = IMG.exec(p); if (!m || m[1] !== slug) throw new Fail(400, 'image'); return p; });
  const cover = b.cover ? str(b.cover, 200) : ''; if (cover && !images.includes(cover)) throw new Fail(400, 'image');
  const lead = fields(b.lead || {}, ['en', 'team', 'body'], images);
  if (!Array.isArray(b.blocks) || b.blocks.length > 400) throw new Fail(400, 'field');
  const blocks = b.blocks.map(x => { if (!x || !KINDS.test(x.t)) throw new Fail(400, 'field'); return { t: x.t, ...fields(x, ['cap', 'sub', 'sub2', 'body', 'body2', 'btn'], images) }; });
  return { item: { id: slug, type: b.type, topics, title, sum: str(b.sum || '', 300), date: b.date, min: Math.min(999, Math.max(1, Math.round(+b.min) || 1)), cover }, doc: { lead, blocks }, images: [...new Set(images)] };
}
/* only known fields get into the repo; the page cleans the markup in them again before showing it */
function fields(x, names, images) {
  const o = {};
  names.forEach(f => { if (x[f]) o[f] = str(x[f], /^body/.test(f) ? 100000 : 500); });
  if (x.url) { o.url = str(x.url, 2000); if (!/^https?:\/\//.test(o.url)) throw new Fail(400, 'field'); }
  if (x.img) {
    if (!Array.isArray(x.img) || x.img.length > 5) throw new Fail(400, 'image');
    const n = v => Math.min(99999, Math.max(0, Math.round(+v) || 0));
    o.img = x.img.map(i => { if (!i || !images.includes(i.src)) throw new Fail(400, 'image'); return { src: i.src, alt: str(i.alt || '', 300), w: n(i.w), h: n(i.h) }; });
  }
  if (x.light === true) o.light = true;
  return o;
}

async function once(t, b) {
  const head = (await gh(t, `${R}/git/ref/heads/${BRANCH}`)).object.sha;
  const base = (await gh(t, `${R}/git/commits/${head}`)).tree.sha;
  const file = p => gh(t, `${R}/contents/${p}?ref=${head}`, { raw: true, miss: '' });
  const src = await file(LIST);
  let list = src ? JSON.parse(src.slice(src.indexOf('['), src.lastIndexOf(']') + 1)) : [];
  const now = new Date().toISOString(), tree = [], put = (path, content) => tree.push({ path, mode: '100644', type: 'blob', content });
  let msg, out;
  const id = b.action === 'delete' ? str(b.slug, 80) : (b._ = check(b)).item.id;
  if (!SLUG.test(id)) throw new Fail(400, 'slug');
  const old = list.find(n => n.id === id), oldImgs = old ? JSON.parse(await file(`content/notes/${id}.json`) || '{}').images || [] : [];
  if (b.action === 'delete') {
    if (!old) throw new Fail(404, 'gone');
    list = list.filter(n => n !== old);
    tree.push({ path: `content/notes/${id}.json`, mode: '100644', type: 'blob', sha: null });
    oldImgs.forEach(path => tree.push({ path, mode: '100644', type: 'blob', sha: null }));
    msg = `Delete note: ${old.title}`; out = { deleted: id };
  } else {
    const { item, doc, images } = b._;
    if (b.action === 'create' && old) throw new Fail(409, 'taken');
    if (b.action === 'edit' && !old) throw new Fail(404, 'gone');
    const n = { ...item, created: old ? old.created : now, updated: now };
    list = [...list.filter(x => x !== old), n];
    put(`content/notes/${id}.json`, JSON.stringify({ ...doc, images }, null, 1) + '\n');
    images.filter(p => !oldImgs.includes(p)).forEach(path => tree.push({ path, mode: '100644', type: 'blob', sha: IMG.exec(path)[2] }));
    oldImgs.filter(p => !images.includes(p)).forEach(path => tree.push({ path, mode: '100644', type: 'blob', sha: null }));
    msg = `${old ? 'Edit' : 'New'} note: ${item.title}`; out = { note: n };
  }
  list.sort((a, c) => c.date.localeCompare(a.date) || c.created.localeCompare(a.created));
  put(LIST, `/* Written by the site's own editor (#write → api/notes.js). Newest first. */\n${HEAD}${js(list)};\n`);
  const nt = await gh(t, `${R}/git/trees`, { method: 'POST', body: { base_tree: base, tree } });
  const c = await gh(t, `${R}/git/commits`, { method: 'POST', body: { message: msg, tree: nt.sha, parents: [head], author: { ...AUTHOR, date: now } } });
  await gh(t, `${R}/git/refs/heads/${BRANCH}`, { method: 'PATCH', body: { sha: c.sha, force: false } });
  return out;
}

module.exports = handler(async (req, res) => {
  const b = await readBody(req), t = await auth(req, res);
  if (!['create', 'edit', 'delete'].includes(b.action)) throw new Fail(400, 'action');
  for (let k = 0; ; k++) {
    try { return send(res, 200, await once(t, b)); } catch (e) { if (e.code !== 'moved' || k >= 2) throw e; }  /* someone else pushed in between — take the new main and try again */
  }
});
