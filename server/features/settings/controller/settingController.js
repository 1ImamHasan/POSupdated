const logger  = require('../../../utils/logger');
const Setting = require('../model/Setting');

// ISS-040: Atomic singleton upsert prevents concurrent duplicate creation
const getSettings = async (req, res) => {
  try {
    let settings = await Setting.findOneAndUpdate(
      { singletonKey: 'global_settings' },
      { $setOnInsert: { singletonKey: 'global_settings' } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.json(settings);
  } catch (error) {
    logger.error({ message: 'GET SETTINGS ERROR', error: error.message });
    res.status(500).json({ message: 'Failed to load settings.' });
  }
};

// ISS-040: Picks only defined keys so omitted fields are not reset to default/undefined
const updateSettings = async (req, res) => {
  try {
    const allowedKeys = [
      'shopName', 'shopPhone', 'shopAddress', 'shopTagline',
      'currencySymbol', 'invoicePrefix', 'lowStockThreshold',
    ];

    const safeData = {};
    for (const key of allowedKeys) {
      if (req.body[key] !== undefined) {
        safeData[key] = req.body[key];
      }
    }

    const settings = await Setting.findOneAndUpdate(
      { singletonKey: 'global_settings' },
      { $set: safeData },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );

    res.json(settings);
  } catch (error) {
    logger.error({ message: 'UPDATE SETTINGS ERROR', error: error.message });
    res.status(500).json({ message: 'Failed to save settings.' });
  }
};

module.exports = { getSettings, updateSettings };
