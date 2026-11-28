const crypto = require('crypto');
const jwt    = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const env    = require('../../../config/env');

const COOKIE_OPTS = {
  httpOnly: true,
  secure:   env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge:   7 * 24 * 60 * 60 * 1000,
};

function signTokens(user) {
  // ISS-020: Drop redundant isActive claim (fresh DB lookup performed on request); pin algorithm to HS256
  const payload      = { id: user._id, role: user.role || 'admin' };
  const accessToken  = jwt.sign(payload, env.JWT_ACCESS_SECRET,  { algorithm: 'HS256', expiresIn: '15m' });
  const refreshToken = jwt.sign({ id: user._id }, env.JWT_REFRESH_SECRET, { algorithm: 'HS256', expiresIn: '7d' });
  return { accessToken, refreshToken };
}

function hashRefreshToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

function verifyRefreshTokenHash(token, storedHash) {
  if (!token || !storedHash) return false;
  if (typeof storedHash === 'string' && storedHash.startsWith('$2')) {
    // Backward compatibility for legacy bcrypt hashes
    return bcrypt.compareSync(token, storedHash);
  }
  const computedHash = hashRefreshToken(token);
  const a = Buffer.from(computedHash, 'utf8');
  const b = Buffer.from(storedHash, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

async function saveRefreshToken(user, refreshToken) {
  // ISS-001: Store full SHA-256 digest instead of 72-byte truncated bcrypt hash
  user.refreshTokenHash = hashRefreshToken(refreshToken);
  await user.save();
}

module.exports = {
  signTokens,
  saveRefreshToken,
  hashRefreshToken,
  verifyRefreshTokenHash,
  COOKIE_OPTS,
};
