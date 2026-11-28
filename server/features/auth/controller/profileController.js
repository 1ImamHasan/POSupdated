const logger = require('../../../utils/logger');
const User   = require('../../users/model/User');

const updateProfile = async (req, res) => {
  try {
    const { name, currentPassword, newPassword } = req.body;
    const userId = req.user._id || req.user.id;
    const user   = await User.findById(userId);

    if (name) user.name = name.trim();

    if (newPassword) {
      if (!currentPassword)
        return res.status(400).json({ message: 'Current password is required' });

      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch)
        return res.status(400).json({ message: 'Current password is incorrect' });

      if (newPassword.length < 8)
        return res.status(400).json({ message: 'New password must be at least 8 characters' });

      user.password         = newPassword;
      user.refreshTokenHash = null;
    }

    await user.save();
    res.json({ message: 'Profile updated successfully', user: user.toJSON() });
  } catch (error) {
    logger.error({ message: 'PROFILE UPDATE ERROR', error: error.message, stack: error.stack });
    res.status(500).json({ message: 'Failed to update profile' });
  }
};

module.exports = { updateProfile };
