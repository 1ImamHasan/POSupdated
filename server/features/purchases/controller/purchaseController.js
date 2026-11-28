const {
  createPurchase, getPurchases,
  getSinglePurchase, deletePurchase,
} = require('../services/purchaseService');

module.exports = { createPurchase, getPurchases, getSinglePurchase, deletePurchase };
