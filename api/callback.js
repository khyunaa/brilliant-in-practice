const { OWNER, configured, cookies, origin, setCookies, sessionCookies, tokenRequest, gh, go } = require('./_lib');
module.exports = async (req, res) => {
  try {
    if (!configured()) return go(res, '/#write-setup');
    const q = new URL(req.url, origin(req)).searchParams, st = cookies(req).bip_state;
    if (q.get('error')) return go(res, '/#write-failed');
    /* GitHub comes here without a state right after the app is installed — start a normal sign-in */
    if (!q.get('state') && q.get('installation_id')) return go(res, '/api/login');
    if (!q.get('code') || !st || q.get('state') !== st) { console.error('callback: state', !!q.get('code'), !!st, !!q.get('state')); return go(res, '/#write-state'); }
    const s = await tokenRequest({ code: q.get('code'), redirect_uri: origin(req) + '/api/callback' });
    const me = await gh(s.t, '/user');
    if (String(me.login).toLowerCase() !== OWNER) return go(res, '/#write-denied');
    setCookies(req, res, [...sessionCookies({ ...s, at0: Date.now() }), ['bip_state', '', 0]]);
    go(res, '/#write');
  } catch (e) { console.error('callback:', e.code || e); go(res, e.code === 'secret' ? '/#write-secret' : '/#write-failed'); }
};
