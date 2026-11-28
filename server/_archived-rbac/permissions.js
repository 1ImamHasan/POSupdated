// NOTE: Defined but not yet wired into routes (single-admin usage for now).
// Enable by adding requirePermission(...) in route files when multi-role staff is added.

// ─── Barakah Enterprises POS — RBAC Permission Matrix ─────────────────────
//
//  admin        → Full access to everything
//  cashier      → Sales & invoicing only. NO buying price, NO profit, NO delete
//  store_keeper → Inventory & suppliers. CAN see buying price. NO sales data.
//
// ──────────────────────────────────────────────────────────────────────────

const PERMISSIONS = {
  // ── Dashboard ────────────────────────────────────────────────────────────
  'dashboard.view':             ['admin'],
  'dashboard.stats':            ['admin'],

  // ── Products ─────────────────────────────────────────────────────────────
  'products.view':              ['admin', 'cashier', 'store_keeper'],
  'products.create':            ['admin', 'store_keeper'],
  'products.edit':              ['admin', 'store_keeper'],
  'products.delete':            ['admin'],
  'products.barcode':           ['admin', 'store_keeper'],
  'products.view_buying_price': ['admin', 'store_keeper'], // 🔐 hidden from cashier

  // ── Sales ────────────────────────────────────────────────────────────────
  'sales.create':               ['admin', 'cashier'],
  'sales.view_all':             ['admin'],
  'sales.edit':                 ['admin'],
  'sales.delete':               ['admin'],
  'sales.history':              ['admin'],

  // ── Customers ────────────────────────────────────────────────────────────
  'customers.view':             ['admin', 'cashier'],
  'customers.create':           ['admin', 'cashier'],
  'customers.edit':             ['admin'],
  'customers.delete':           ['admin'],
  'customers.details':          ['admin'],

  // ── Due ──────────────────────────────────────────────────────────────────
  'due.collect':                ['admin', 'cashier'],
  'due.report':                 ['admin'],

  // ── Expenses ─────────────────────────────────────────────────────────────
  'expenses.view':              ['admin'],
  'expenses.create':            ['admin'],
  'expenses.edit':              ['admin'],
  'expenses.delete':            ['admin'],

  // ── Reports ──────────────────────────────────────────────────────────────
  'reports.view':               ['admin'],
  'reports.export':             ['admin'],

  // ── Settings ─────────────────────────────────────────────────────────────
  'settings.view':              ['admin'],
  'settings.edit':              ['admin'],

  // ── Returns ──────────────────────────────────────────────────────────────
  'returns.view':               ['admin'],
  'returns.create':             ['admin'],

  // ── Suppliers ────────────────────────────────────────────────────────────
  'suppliers.view':             ['admin', 'store_keeper'],
  'suppliers.create':           ['admin', 'store_keeper'],
  'suppliers.edit':             ['admin', 'store_keeper'],
  'suppliers.delete':           ['admin'],

  // ── Purchases ────────────────────────────────────────────────────────────
  'purchases.view':             ['admin', 'store_keeper'],
  'purchases.create':           ['admin', 'store_keeper'],
  'purchases.delete':           ['admin'],

  // ── Users ────────────────────────────────────────────────────────────────
  'users.view':                 ['admin'],
  'users.create':               ['admin'],
  'users.edit':                 ['admin'],
  'users.delete':               ['admin'],
  'users.change_role':          ['admin'],
};

function can(role, permission) {
  const allowed = PERMISSIONS[permission];
  if (!allowed) return false;
  return allowed.includes(role);
}

function requirePermission(permission) {
  return (req, res, next) => {
    if (!req.user)
      return res.status(401).json({ message: 'Not authenticated' });
    if (!can(req.user.role, permission)) {
      return res.status(403).json({
        message: `Permission denied: ${permission}`,
        required: permission,
        yourRole: req.user.role,
      });
    }
    next();
  };
}

function requireAnyPermission(...permissions) {
  return (req, res, next) => {
    if (!req.user)
      return res.status(401).json({ message: 'Not authenticated' });
    const hasAny = permissions.some(p => can(req.user.role, p));
    if (!hasAny) {
      return res.status(403).json({
        message: 'Permission denied',
        required: permissions,
        yourRole: req.user.role,
      });
    }
    next();
  };
}

module.exports = { requirePermission, requireAnyPermission, can, PERMISSIONS };
