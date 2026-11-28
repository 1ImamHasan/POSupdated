const jwt  = require('jsonwebtoken');
const User = require('../../users/model/User');
const env  = require('../../../config/env');

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer '))
    return res.status(401).json({ message: 'No token provided' });

  const token = authHeader.split(' ')[1];
  try {
    // ISS-020: Pin verified algorithm to HS256 to prevent algorithm confusion attacks
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET, { algorithms: ['HS256'] });

    // FIX #6 & ISS-023: Always do DB check including role — role পরিবর্তন হলে তাৎক্ষণিক কাজ করবে
    const user = await User.findById(decoded.id).select('_id isActive name role').lean();
    if (!user)
      return res.status(401).json({ message: 'User not found' });
    if (!user.isActive)
      return res.status(403).json({ message: 'Account is deactivated' });

    req.user = {
      _id:      user._id,
      id:       user._id,
      isActive: user.isActive,
      name:     user.name,
      role:     user.role || 'admin',
    };
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError')
      return res.status(401).json({ message: 'Access token expired', code: 'TOKEN_EXPIRED' });
    return res.status(401).json({ message: 'Invalid token' });
  }
};

module.exports = { authMiddleware };
