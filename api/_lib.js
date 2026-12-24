/* Shared by the note-writing endpoints. Only the owner's GitHub account can get a session; notes are commits to this repo.
   Needs one Vercel environment variable: GITHUB_CLIENT_SECRET (of the site's GitHub App). The client ID is public. */
const crypto = require('crypto');

const OWNER = 'khyunaa', REPO = 'brilliant-in-practice', BRANCH = 'main';
const AUTHOR = { name: 'khyunaa', email: 'brilliant.in.practice@gmail.com' };
const API = process.env.GITHUB_API_URL_TEST || 'https://api.github.com';
const WEB = process.env.GITHUB_WEB_URL_TEST || 'https://github.com';
const CLIENT_ID = process.env.GITHUB_CLIENT_ID || 'Iv23liKCqAQTdCdmwEGM';
const DAYS = 60;

class Fail extends Error { constructor(status, code) { super(code); this.status = status; this.code = code; } }

const SECRET = (process.env.GITHUB_CLIENT_SECRET || '').trim();
const configured = () => !!SECRET;
const key = () => crypto.createHash('sha256').update('bip-session-v1:' + SECRET).digest();
function seal(obj) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', key(), iv);
  const body = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]).toString('base64url');
}
function unseal(s) {
  try {
    const b = Buffer.from(s, 'base64url'), d = crypto.createDecipheriv('aes-256-gcm', key(), b.subarray(0, 12), { authTagLength: 16 });
    d.setAuthTag(b.subarray(12, 28));
    return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8'));
  } catch (e) { return null; }
}

const cookies = req => Object.fromEntries(String(req.headers.cookie || '').split(/;\s*/).filter(Boolean).map(p => { const i = p.indexOf('='); return [p.slice(0, i), p.slice(i + 1)]; }));
const isLocal = req => /^(localhost|127\.0\.0\.1)(:|$)/.test(req.headers.host || '');
const origin = req => (isLocal(req) ? 'http://' : 'https://') + req.headers.host;
function setCookies(req, res, list) {
  const sec = isLocal(req) ? '' : '; Secure';
  res.setHeader('Set-Cookie', list.map(([n, v, age, open]) => `${n}=${v}; Path=/; Max-Age=${age}; SameSite=Lax${sec}${open ? '' : '; HttpOnly'}`));
}
/* bip_owner holds no secret: it only tells the page to show the owner's buttons. Every write is checked here. */
const sessionCookies = s => [['bip_s', seal(s), DAYS * 86400], ['bip_owner', '1', DAYS * 86400, true]];
const clearCookies = () => [['bip_s', '', 0], ['bip_owner', '', 0, true]];

async function tokenRequest(params) {
  const r = await fetch(WEB + '/login/oauth/access_token', {
    method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: CLIENT_ID, client_secret: SECRET, ...params })
  });
  const j = await r.json().catch(() => ({}));
  if (!j.access_token) { console.error('token exchange:', r.status, j.error || 'no error code'); throw new Fail(401, j.error === 'incorrect_client_credentials' ? 'secret' : 'login'); }
  return { t: j.access_token, x: j.expires_in ? Date.now() + j.expires_in * 1000 : 0, r: j.refresh_token || '', at: Date.now() };
}

async function gh(token, path, opt = {}) {
  const r = await fetch(API + path, {
    method: opt.method || 'GET',
    headers: { Authorization: 'Bearer ' + token, Accept: opt.raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'brilliant-in-practice', ...(opt.body ? { 'Content-Type': 'application/json' } : {}) },
    body: opt.body ? JSON.stringify(opt.body) : undefined, cache: 'no-store'
  });
  if (r.ok) return opt.raw ? r.text() : r.json();
  if (r.status === 404 && opt.miss !== undefined) return opt.miss;
  if (r.status === 401) throw new Fail(401, 'login');
  if (r.status === 403 || r.status === 404) throw new Fail(502, 'permission');
  throw new Fail(r.status === 422 || r.status === 409 ? 409 : 502, r.status === 422 || r.status === 409 ? 'moved' : 'github');
}

/* the signed-in owner's token, renewed when it has run out */
async function auth(req, res) {
  if (!configured()) throw new Fail(503, 'setup');
  let s = unseal(cookies(req).bip_s || '');
  if (!s || !s.t || Date.now() - s.at0 > DAYS * 86400e3) throw new Fail(401, 'login');
  if (s.x && s.x - Date.now() < 60e3) {
    if (!s.r) throw new Fail(401, 'login');
    s = { ...await tokenRequest({ grant_type: 'refresh_token', refresh_token: s.r }), at0: s.at0 };
    setCookies(req, res, sessionCookies(s));
  }
  return s.t;
}

/* POST only, same site only, JSON only */
async function readBody(req) {
  if (req.method !== 'POST') throw new Fail(405, 'method');
  if (req.headers.origin !== origin(req)) throw new Fail(403, 'origin');
  if (!/^application\/json/.test(req.headers['content-type'] || '')) throw new Fail(415, 'type');
  let b; try { b = req.body; } catch (e) { throw new Fail(400, 'json'); }
  if (!b || typeof b !== 'object') throw new Fail(400, 'json');
  return b;
}
const send = (res, status, obj) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(obj)); };
const go = (res, to) => { res.statusCode = 302; res.setHeader('Cache-Control', 'no-store'); res.setHeader('Location', to); res.end(); };
const handler = fn => async (req, res) => {
  try { await fn(req, res); } catch (e) {
    if (!(e instanceof Fail)) console.error(e);
    send(res, e instanceof Fail ? e.status : 500, { error: e instanceof Fail ? e.code : 'server' });
  }
};

module.exports = { crypto, CLIENT_ID, OWNER, REPO, BRANCH, AUTHOR, WEB, Fail, configured, cookies, origin, setCookies, sessionCookies, clearCookies, tokenRequest, gh, auth, readBody, send, go, handler };
