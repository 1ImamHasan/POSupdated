const logger   = require('../../../utils/logger');
const Product  = require('../../products/model/Product');
const Customer = require('../../customers/model/Customer');
const Sale     = require('../../sales/model/Sale');

const search = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length < 2)
      return res.json({ products: [], customers: [], sales: [] });

    const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

    const [products, customers, sales] = await Promise.all([
      Product.find({ $or: [{ name: regex }, { category: regex }, { barcode: regex }] })
        .limit(5).select('name category salePrice stock barcode unit'),
      Customer.find({ $or: [{ name: regex }, { phone: regex }, { customerId: regex }] })
        .limit(5).select('name phone customerId address'),
      Sale.find({ $or: [{ customerName: regex }, { customerId: regex }] })
        .sort({ createdAt: -1 }).limit(4)
        .select('customerName customerId totalAmount paymentStatus createdAt'),
    ]);

    res.json({ products, customers, sales });
  } catch (error) {
    logger.error({ message: 'SEARCH ERROR', error: error.message });
    res.status(500).json({ message: 'Search failed' });
  }
};

module.exports = { search };
