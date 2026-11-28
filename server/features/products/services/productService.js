const { handleMongooseError } = require('../../../utils/errorHandler');
const { logControllerError, notFoundMessage, failedToMessage } = require('../../../utils/controllerError');
const Product = require('../model/Product');
// ISS-033: import Sale to guard against orphaned product references
const Sale    = require('../../sales/model/Sale');

const createProduct = async (req, res) => {
  try {
    const { name, category, salePrice, unit, barcode } = req.body;
    if (!name || !category || salePrice === undefined || !unit)
      return res.status(400).json({ message: 'All fields are required' });

    // purchasePrice ও stock ইচ্ছাকৃতভাবে request body থেকে নেওয়া হয় না —
    // এগুলো শুধু Purchase entry (lotService) থেকেই আসবে, creation-এ সবসময় 0।
    // ISS-024: Ensure empty/whitespace barcode becomes undefined so sparse index skips it
    const cleanBarcode = barcode && typeof barcode === 'string' && barcode.trim() ? barcode.trim() : undefined;
    const product = await Product.create({ name, category, salePrice, unit, barcode: cleanBarcode, purchasePrice: 0, stock: 0 });
    res.status(201).json(product);
  } catch (error) {
    if (error.code === 11000) {
      const msg = handleMongooseError(error);
      return res.status(409).json({ message: msg }); // 409 Conflict, not 500
    }
    if (error.name === 'ValidationError') {
      const msg = handleMongooseError(error);
      return res.status(400).json({ message: msg }); // 400, not 500
    }
    logControllerError('CREATE_PRODUCT', error);
    res.status(500).json(failedToMessage('create product'));
  }
};

const updateProduct = async (req, res) => {
  try {
    const { name, category, salePrice, unit, barcode } = req.body;
    if (!name || !category || salePrice === undefined || !unit)
      return res.status(400).json({ message: 'All fields are required' });

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json(notFoundMessage('Product'));

    // purchasePrice ও stock ইচ্ছাকৃতভাবে এখানে আপডেট হয় না — এই দুটো ফিল্ড
    // lotService-এর মাধ্যমে Purchase/Sale/Return flow-এ নিয়ন্ত্রিত হয়। সরাসরি
    // এডিট করলে Product.stock আর PurchaseLot.remainingQuantity-র মধ্যে drift
    // তৈরি হয়ে assertStockLotConsistency ভবিষ্যতের transaction-এ fail করবে।
    const cleanBarcode = barcode && typeof barcode === 'string' && barcode.trim() ? barcode.trim() : undefined;
    product.name      = name;
    product.category  = category;
    product.salePrice = salePrice;
    product.unit       = unit;
    product.barcode    = cleanBarcode;

    const updatedProduct = await product.save();
    res.status(200).json(updatedProduct);
  } catch (error) {
    if (error.code === 11000) {
      const msg = handleMongooseError(error);
      return res.status(409).json({ message: msg }); // 409 Conflict, not 500
    }
    if (error.name === 'ValidationError') {
      const msg = handleMongooseError(error);
      return res.status(400).json({ message: msg }); // 400, not 500
    }
    logControllerError('UPDATE_PRODUCT', error);
    res.status(500).json(failedToMessage('update product'));
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json(notFoundMessage('Product'));

    // ISS-033: Block deletion if this product appears on any historical sale
    const isReferenced = await Sale.exists({ 'items.product': product._id });
    if (isReferenced) {
      return res.status(400).json({
        message: 'Cannot delete product: it is referenced in one or more sales records. Deactivate it instead.',
      });
    }

    await product.deleteOne();
    res.status(200).json({ message: 'Product deleted successfully' });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: `Invalid product ID: ${error.value}` });
    }
    logControllerError('DELETE_PRODUCT', error);
    res.status(500).json(failedToMessage('delete product'));
  }
};

module.exports = { createProduct, updateProduct, deleteProduct };
