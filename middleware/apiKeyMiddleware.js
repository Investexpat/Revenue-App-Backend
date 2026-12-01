const crypto = require('crypto');

const safeEqual = (a, b) => {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

const requireApiKey = (req, res, next) => {
  const expectedKey = process.env.COCKPIT_API_KEY;

  if (!expectedKey) {
    return res.status(503).json({ message: 'Cockpit API key is not configured' });
  }

  const headerKey = req.get('x-api-key');
  const authorization = req.get('authorization') || '';
  const bearerKey = authorization.startsWith('Bearer ')
    ? authorization.slice('Bearer '.length).trim()
    : '';
  const providedKey = headerKey || bearerKey;

  if (!providedKey || !safeEqual(providedKey, expectedKey)) {
    return res.status(401).json({ message: 'Invalid API key' });
  }

  next();
};

module.exports = requireApiKey;
