const { logControllerError, notFoundMessage, failedToMessage } = require('../../../utils/controllerError');
const Product = require('../model/Product');
const Setting = require('../../settings/model/Setting');
const { escapeRegex } = require('../../../utils/regex');
const { calculatePricing } = require('../../../utils/pricingHelper');
const { sanitizeProductForRole, can } = require('../../auth/middleware/permissions');
const { parsePagination } = require('../../../utils/paginationHelper');

// ISS-051: Build a search filter that is cheaper than a full unanchored regex scan
function buildProductSearchFilter(search) {
  if (!search || !search.trim()) return {};
  const term = search.trim();
  const escaped = escapeRegex(term);
  // Prefix-anchored for name and category (can use index range scan)
  const prefixRegex = new RegExp(`^${escaped}`, 'i');
  // Unanchored for barcode (users may search a partial middle segment)
  const anywhereRegex = new RegExp(escaped, 'i');
  return {
    $or: [
      { name: prefixRegex },
      { category: prefixRegex },
      { barcode: anywhereRegex },
    ],
  };
}

const getProducts = async (req, res) => {
  try {
    // ISS-082: Uniform pagination helper with max 100 limit cap
    const { page, limit, skip } = parsePagination(req.query);

    const { search, category, stockFilter, minPrice, maxPrice } = req.query;

    const settings = await Setting.findOne();
    const lowStockThreshold = Number(settings?.lowStockThreshold ?? 5);

    // Filter applied only to the paginated list — stats below always reflect full inventory
    const filterMatch = {};

    // ISS-051 & ISS-042: Use prefix-anchored regex with type guard
    if (typeof search === 'string' && search.trim()) {
      Object.assign(filterMatch, buildProductSearchFilter(search.trim()));
    }

    if (typeof category === 'string' && category.trim() && category !== 'All') {
      filterMatch.category = new RegExp(`^${escapeRegex(category.trim())}$`, 'i');
    }

    if (stockFilter === 'instock')         filterMatch.stock = { $gt: lowStockThreshold };
    else if (stockFilter === 'lowstock')   filterMatch.stock = { $gt: 0, $lte: lowStockThreshold };
    else if (stockFilter === 'outofstock') filterMatch.stock = 0;

    if (minPrice || maxPrice) {
      filterMatch.salePrice = {};
      if (minPrice) filterMatch.salePrice.$gte = Number(minPrice);
      if (maxPrice) filterMatch.salePrice.$lte = Number(maxPrice);
    }

    // ISS-050: Sort uses { createdAt: -1 } which now has a matching index.
    // ISS-052: Run the full-collection stats counts only on page 1.
    const baseQueries = [
      Product.find(filterMatch).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Product.countDocuments(filterMatch),
    ];

    if (page === 1) {
      baseQueries.push(
        Product.countDocuments(),
        Product.countDocuments({ stock: { $gt: 0, $lte: lowStockThreshold } }),
        Product.countDocuments({ stock: 0 }),
        Product.distinct('category'),
      );
    }

    const results = await Promise.all(baseQueries);
    const [products, total] = results;

    // ISS-036: Sanitize product purchasePrice if role lacks products.view_buying_price
    const sanitizedProducts = products.map(p => sanitizeProductForRole(p, req.user?.role));

    const response = {
      data: sanitizedProducts,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    };

    if (page === 1) {
      const [, , totalProducts, lowStock, outOfStock, categories] = results;
      response.stats = {
        totalProducts,
        lowStock,
        outOfStock,
        categories: (categories || []).filter(Boolean).sort((a, b) => a.localeCompare(b)),
        lowStockThreshold,
      };
    }

    res.status(200).json(response);
  } catch (error) {
    logControllerError('GET_PRODUCTS', error);
    res.status(500).json(failedToMessage('fetch products'));
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).lean();
    if (!product) return res.status(404).json(notFoundMessage('Product'));

    res.status(200).json(sanitizeProductForRole(product, req.user?.role));
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: `Invalid product ID: ${error.value}` });
    }
    logControllerError('GET_PRODUCT_BY_ID', error);
    res.status(500).json(failedToMessage('fetch product'));
  }
};

// Pricing Safety Assistant
const getPricingPreview = async (req, res) => {
  try {
    // ISS-036: Enforce permission check for buying price calculation
    if (!can(req.user?.role, 'products.view_buying_price')) {
      return res.status(403).json({
        message: 'Permission denied: products.view_buying_price',
        required: 'products.view_buying_price',
        yourRole: req.user?.role,
      });
    }

    const product = await Product.findById(req.params.id).lean();
    if (!product) return res.status(404).json(notFoundMessage('Product'));

    const salePrice = req.query.salePrice !== undefined
      ? Number(req.query.salePrice)
      : product.salePrice;

    if (Number.isNaN(salePrice) || salePrice < 0) {
      return res.status(400).json({ message: 'salePrice must be a non-negative number' });
    }

    const pricing = calculatePricing(product.purchasePrice, salePrice);
    res.status(200).json(pricing);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: `Invalid product ID: ${error.value}` });
    }
    logControllerError('GET_PRICING_PREVIEW', error);
    res.status(500).json(failedToMessage('calculate pricing preview'));
  }
};

module.exports = { getProducts, getProductById, getPricingPreview };
