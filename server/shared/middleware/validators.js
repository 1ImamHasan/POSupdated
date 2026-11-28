const { body, param, query } = require('express-validator');

// -- Auth ------------------------------------------------------------------
exports.loginRules = [
  body('email')
    .isEmail().withMessage('Valid email required')
    // ISS-004: Preserve dots and subaddresses in normalizeEmail to avoid mismatch with stored emails
    .normalizeEmail({
      gmail_remove_dots: false,
      gmail_remove_subaddress: false,
      outlookdotcom_remove_subaddress: false,
      yahoo_remove_subaddress: false,
      icloud_remove_subaddress: false,
      all_lowercase: true,
    })
    .isLength({ max: 254 }).withMessage('Email too long'),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isString().withMessage('Password must be a string')
    .isLength({ max: 128 }).withMessage('Password too long'),
];

// -- Products --------------------------------------------------------------
exports.productRules = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }).withMessage('Name too long'),
  body('category').trim().notEmpty().withMessage('Category is required').isLength({ max: 50 }).withMessage('Category too long'),
  // purchasePrice ও stock client body-তে আসে না (backend-controlled, see productService.js),
  // তাই এখানে validate করা হয় না।
  body('salePrice').isFloat({ min: 0 }).withMessage('salePrice must be >= 0'),
  body('unit').trim().notEmpty().withMessage('Unit is required').isLength({ max: 20 }).withMessage('Unit too long'),
  body('barcode').optional().trim().isLength({ max: 50 }).withMessage('Barcode too long'),
];

// -- Sales -----------------------------------------------------------------
exports.saleRules = [
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.product').isMongoId().withMessage('Each item must have a valid product ID'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be >= 1'),
  body('paidAmount').isFloat({ min: 0 }).withMessage('paidAmount must be >= 0'),
  body('paymentMethod')
    .isIn(['Cash', 'Bkash', 'Nagad', 'Card', 'Bank'])
    .withMessage('Invalid payment method'),
  body('customer').optional({ nullable: true }).isMongoId().withMessage('Invalid customer ID'),
  body('customerId').optional({ nullable: true }).trim().isLength({ max: 50 }).withMessage('customerId too long'),
  body('customerName').optional({ nullable: true }).trim().isLength({ max: 100 }).withMessage('customerName too long'),
  body('customerPhone').optional({ nullable: true }).trim().isLength({ max: 20 }).withMessage('customerPhone too long'),
  body('discountType').optional({ nullable: true }).isIn(['fixed', 'percentage']).withMessage('Invalid discount type'),
  body('discountValue').optional({ nullable: true }).isFloat({ min: 0 }).withMessage('discountValue must be >= 0'),
];

exports.collectRules = [
  body('amount').isFloat({ gt: 0 }).withMessage('Amount must be greater than 0'),
];

// -- Customers -------------------------------------------------------------
exports.customerRules = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }).withMessage('Name too long'),
  body('phone').trim().notEmpty().withMessage('Phone is required').isLength({ max: 20 }).withMessage('Phone too long'),
  body('address').optional().trim().isLength({ max: 200 }).withMessage('Address too long'),
  body('note').optional().trim().isLength({ max: 500 }).withMessage('Note too long'),
];

// -- Expenses --------------------------------------------------------------
exports.expenseRules = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 150 }).withMessage('Title too long'),
  body('category').trim().notEmpty().withMessage('Category is required').isLength({ max: 50 }).withMessage('Category too long'),
  body('amount').isFloat({ gt: 0 }).withMessage('Amount must be greater than 0'),
  body('expenseDate').isISO8601().withMessage('Valid date required'),
  body('note').optional().trim().isLength({ max: 500 }).withMessage('Note too long'),
];


// -- Pagination ------------------------------------------------------------
exports.paginationRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be >= 1'),
  query('limit').optional().isInt({ min: 1, max: 1000 }).withMessage('limit must be 1-1000'),
];

// -- MongoID param ---------------------------------------------------------
exports.mongoIdParam = [
  param('id').isMongoId().withMessage('Invalid ID format'),
];

// -- Purchases ---------------------------------------------------------
exports.purchaseRules = [
  body('supplier').optional({ nullable: true }).isMongoId().withMessage('Invalid supplier ID'),
  body('supplierName').optional().trim().isLength({ max: 100 }),
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.product').isMongoId().withMessage('Each item must have a valid product ID'),
  body('items.*.quantity').isFloat({ min: 1 }).withMessage('Quantity must be >= 1'),
  body('items.*.purchasePrice').isFloat({ min: 0 }).withMessage('purchasePrice must be >= 0'),
  body('notes').optional().trim(),
  body('purchasedAt').optional().isISO8601().withMessage('Invalid date format'),
];

// -- Suppliers -----------------------------------------------------------
exports.supplierRules = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
  body('phone').optional().trim().isLength({ max: 20 }).withMessage('Phone too long'),
  body('email').optional({ checkFalsy: true }).trim().isEmail().withMessage('Invalid email format'),
  body('address').optional().trim().isLength({ max: 200 }),
  body('notes').optional().trim(),
];

// -- Settings --------------------------------------------------------------
exports.settingRules = [
  body('shopName').optional().trim().isLength({ max: 100 }).withMessage('shopName too long'),
  body('shopPhone').optional().trim().isLength({ max: 20 }).withMessage('shopPhone too long'),
  body('shopAddress').optional().trim().isLength({ max: 200 }).withMessage('shopAddress too long'),
  body('shopTagline').optional().trim().isLength({ max: 150 }).withMessage('shopTagline too long'),
  body('currencySymbol').optional().trim().isLength({ max: 5 }).withMessage('currencySymbol too long'),
  body('invoicePrefix').optional().trim().isLength({ max: 10 }).withMessage('invoicePrefix too long'),
  body('logoUrl').optional().trim().isLength({ max: 300 }).withMessage('logoUrl too long'),
  body('lowStockThreshold').optional().isFloat({ min: 0 }).withMessage('lowStockThreshold must be >= 0'),
];

// -- Profile ---------------------------------------------------------------
exports.updateProfileRules = [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty').isLength({ max: 100 }),
  body('currentPassword').optional().isString().isLength({ max: 128 }).withMessage('Invalid currentPassword'),
  body('newPassword').optional().isString().isLength({ min: 8, max: 128 }).withMessage('New password must be 8-128 characters'),
];

// -- Search & Dates ---------------------------------------------------
exports.searchRules = [
  query('q').optional().isString().withMessage('q must be a string').trim().isLength({ max: 100 }).withMessage('Search query too long'),
  query('search').optional().isString().withMessage('search must be a string').trim().isLength({ max: 100 }).withMessage('Search query too long'),
];

exports.dateRangeRules = [
  query('startDate').optional().isISO8601().withMessage('startDate must be a valid ISO8601 date'),
  query('endDate').optional().isISO8601().withMessage('endDate must be a valid ISO8601 date'),
];

// -- Returns -----------------------------------------------------------
exports.saleIdParam = [
  param('saleId').isMongoId().withMessage('Invalid sale ID format'),
];
exports.returnRules = [
  body('returnType').isIn(['full', 'partial']).withMessage('returnType must be full or partial'),
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.product').isMongoId().withMessage('Each item must have a valid product ID'),
  body('items.*.quantity').isFloat({ min: 1 }).withMessage('Quantity must be >= 1'),
  body('reason').optional().trim().isLength({ max: 300 }),
];
