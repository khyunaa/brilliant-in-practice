/* One picture at a time, so a note with many photos stays under the request size limit. Returns the blob's sha;
   the picture joins the site only when the note is published. */
const { OWNER, REPO, Fail, auth, readBody, gh, send, handler } = require('./_lib');
module.exports = handler(async (req, res) => {
  const b = await readBody(req), t = await auth(req, res);
  if (typeof b.data !== 'string' || b.data.length > 4.2e6 || !/^[A-Za-z0-9+/]+=*$/.test(b.data)) throw new Fail(400, 'image');
  const h = Buffer.from(b.data.slice(0, 24), 'base64');
  const ext = h[0] === 0xff && h[1] === 0xd8 ? 'jpg' : h.toString('latin1', 1, 4) === 'PNG' ? 'png' : h.toString('latin1', 0, 3) === 'GIF' ? 'gif' : h.toString('latin1', 8, 12) === 'WEBP' ? 'webp' : '';
  if (!ext) throw new Fail(400, 'image');
  const r = await gh(t, `/repos/${OWNER}/${REPO}/git/blobs`, { method: 'POST', body: { content: b.data, encoding: 'base64' } });
  send(res, 200, { sha: r.sha, ext });
});
