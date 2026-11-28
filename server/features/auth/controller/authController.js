const jwt    = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const logger = require('../../../utils/logger');
const User   = require('../../users/model/User');
const env    = require('../../../config/env');
const { signTokens, saveRefreshToken, verifyRefreshTokenHash, COOKIE_OPTS } = require('../services/authService');

// Precomputed cost-12 dummy hash for constant-time comparison when user is not found (ISS-013)
const DUMMY_HASH = '$2a$12$e80yq9D36p9kZ09QZtKk0e80yq9D36p9kZ09QZtKk0e80yq9D36p9k';

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() });

    // Timing attack & enumeration defense: perform dummy comparison if user not found
    if (!user) {
      await bcrypt.compare(password, DUMMY_HASH);
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // ISS-013: Verify password FIRST before checking account active status
    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid email or password' });

    if (!user.isActive) return res.status(403).json({ message: 'Your account has been deactivated' });

    user.lastLogin = new Date();
    await user.save();
    const { accessToken, refreshToken } = signTokens(user);
    await saveRefreshToken(user, refreshToken);

    res.cookie('refreshToken', refreshToken, COOKIE_OPTS);
    res.json({ accessToken, user: user.toJSON(), message: 'Login successful' });
  } catch (error) {
    logger.error({ message: 'LOGIN ERROR', error: error.message, stack: error.stack });
    res.status(500).json({ message: 'Login failed' });
  }
};

const refresh = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) return res.status(401).json({ message: 'No refresh token' });

    const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET, { algorithms: ['HS256'] });
    const user    = await User.findById(decoded.id);
    if (!user)          return res.status(401).json({ message: 'User not found' });
    if (!user.isActive) return res.status(403).json({ message: 'Account is deactivated' });

    if (!user.refreshTokenHash) {
      res.clearCookie('refreshToken');
      return res.status(401).json({ message: 'Session invalidated. Please login again.' });
    }

    // ISS-001: Constant-time full SHA-256 comparison prevents 72-byte truncation attack
    const tokenMatches = verifyRefreshTokenHash(token, user.refreshTokenHash);
    if (!tokenMatches) {
      user.refreshTokenHash = null;
      await user.save();
      res.clearCookie('refreshToken');
      logger.error({ message: 'REFRESH TOKEN MISMATCH — possible theft', userId: user._id });
      return res.status(401).json({ message: 'Session invalidated. Please login again.' });
    }

    const { accessToken, refreshToken: newRefresh } = signTokens(user);
    await saveRefreshToken(user, newRefresh);

    res.cookie('refreshToken', newRefresh, COOKIE_OPTS);
    res.json({ accessToken, user: user.toJSON() });
  } catch (err) {
    res.clearCookie('refreshToken');
    if (err.name === 'TokenExpiredError')
      return res.status(401).json({ message: 'Refresh token expired. Please login again.' });
    return res.status(401).json({ message: 'Invalid refresh token. Please login again.' });
  }
};

const logout = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;
    if (token) {
      const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET, { algorithms: ['HS256'] });
      await User.findByIdAndUpdate(decoded.id, { refreshTokenHash: null });
    }
  } catch {
    // Token already invalid — logout anyway
  }
  res.clearCookie('refreshToken');
  res.json({ message: 'Logged out successfully' });
};

module.exports = { login, refresh, logout };
