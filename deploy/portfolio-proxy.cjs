const { createHmac } = require('node:crypto');
const { visitorIdentity } = require('./proxy-visitor.cjs');
function portfolioIdentity(cookie, secret, trustedIp = 'local') {
  const visitor = visitorIdentity(cookie, secret);
  return {
    ...visitor,
    visitor: createHmac('sha256', secret).update('visitor:' + visitor.cookie).digest('hex'),
    client: createHmac('sha256', secret).update('client:' + trustedIp).digest('hex'),
  };
}
module.exports = { portfolioIdentity };
