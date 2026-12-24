const { crypto, WEB, configured, origin, setCookies, go } = require('./_lib');
module.exports = (req, res) => {
  if (!configured()) return go(res, '/#write-setup');
  const state = crypto.randomBytes(24).toString('base64url');
  setCookies(req, res, [['bip_state', state, 600]]);
  go(res, `${WEB}/login/oauth/authorize?` + new URLSearchParams({ client_id: process.env.GITHUB_CLIENT_ID, redirect_uri: origin(req) + '/api/callback', state, login: 'khyunaa' }));
};
