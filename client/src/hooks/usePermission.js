import { useAuth } from '@/context/AuthContext';

// ─── Barakah Enterprises POS — Client RBAC Permission Matrix ───────────────
export const PERMISSIONS = {
  // ── Dashboard ────────────────────────────────────────────────────────────
  'dashboard.view':             ['admin'],
  'dashboard.stats':            ['admin'],

  // ── Products ─────────────────────────────────────────────────────────────
  'products.view':              ['admin', 'cashier', 'store_keeper'],
  'products.create':            ['admin', 'store_keeper'],
  'products.edit':              ['admin', 'store_keeper'],
  'products.delete':            ['admin'],
  'products.barcode':           ['admin', 'store_keeper'],
  'products.view_buying_price': ['admin', 'store_keeper'],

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

export default function usePermission() {
  const { user } = useAuth();
  const role = user?.role || 'admin';

  const can = (permission) => {
    if (!permission) return true;
    const allowed = PERMISSIONS[permission];
    if (!allowed) return true;
    return allowed.includes(role);
  };

  const canAll = (...permissions) => permissions.every(can);
  const canAny = (...permissions) => permissions.some(can);

  return { can, canAll, canAny, role };
}
