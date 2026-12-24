const { clearCookies, setCookies, readBody, send, handler } = require('./_lib');
module.exports = handler(async (req, res) => { await readBody(req); setCookies(req, res, clearCookies()); send(res, 200, { ok: true }); });
