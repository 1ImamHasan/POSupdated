import {
  LayoutDashboard, ShoppingCart, Package, Users, CircleMinus,
  BarChart2, Settings, RotateCcw, Truck, Zap,
} from 'lucide-react';

export const navGroups = [
  {
    name: 'Dashboard',
    path: '/',
    permission: 'dashboard.view',
  },
  {
    name: 'Quick Actions',
    children: [
      { name: 'New Sale',       path: '/sales',          roles: ['admin', 'cashier'],      permission: 'sales.create'     },
      { name: 'Add Product',    path: '/add-product',    roles: ['admin', 'store_keeper'], permission: 'products.create'  },
      { name: 'Add Customer',   path: '/add-customer',   roles: ['admin', 'cashier'],      permission: 'customers.create' },
      { name: 'Due Collection', path: '/due-collection', roles: ['admin', 'cashier'],      permission: 'due.collect'      },
      { name: 'New Purchase',   path: '/add-purchase',   roles: ['admin', 'store_keeper'], permission: 'purchases.create' },
      { name: 'Add Expense',    path: '/expenses',       roles: ['admin'],                 permission: 'expenses.create'  },
    ],
  },
  {
    name: 'Sales',
    children: [
      { name: 'New Sale',      path: '/sales',         roles: ['admin', 'cashier'], permission: 'sales.create'  },
      { name: 'Sales History', path: '/sales-history', roles: ['admin'],            permission: 'sales.history' },
    ],
  },
  {
    name: 'Products',
    children: [
      { name: 'Product List',     path: '/products',         roles: ['admin', 'cashier', 'store_keeper'], permission: 'products.view'    },
      { name: 'Add Product',      path: '/add-product',      roles: ['admin', 'store_keeper'],            permission: 'products.create'  },
      { name: 'Barcode Stickers', path: '/barcode-stickers', roles: ['admin', 'store_keeper'],            permission: 'products.barcode' },
    ],
  },
  {
    name: 'Customers',
    children: [
      { name: 'Customer List',  path: '/customers',            roles: ['admin', 'cashier'], permission: 'customers.view'   },
      { name: 'Add Customer',   path: '/add-customer',         roles: ['admin', 'cashier'], permission: 'customers.create' },
      { name: 'Due Collection', path: '/due-collection',       roles: ['admin', 'cashier'], permission: 'due.collect'      },
      { name: 'Due Report',     path: '/customer-due-report',  roles: ['admin'],            permission: 'due.report'       },
    ],
  },
  {
    name: 'Returns',
    icon: 'Returns',
    children: [
      { name: 'Return History', path: '/return-history', roles: ['admin'], permission: 'returns.view' },
    ],
  },
  {
    name: 'Suppliers',
    icon: 'Suppliers',
    children: [
      { name: 'Supplier List', path: '/suppliers',    roles: ['admin', 'store_keeper'], permission: 'suppliers.view'   },
      { name: 'Add Supplier',  path: '/add-supplier', roles: ['admin', 'store_keeper'], permission: 'suppliers.create' },
    ],
  },
  {
    name: 'Purchases',
    icon: 'Purchases',
    children: [
      { name: 'New Purchase',      path: '/add-purchase',     roles: ['admin', 'store_keeper'], permission: 'purchases.create' },
      { name: 'Purchase History',  path: '/purchase-history', roles: ['admin', 'store_keeper'], permission: 'purchases.view'   },
    ],
  },
  {
    name: 'Expenses',
    children: [
      { name: 'Add Expense',     path: '/expenses',        roles: ['admin'], permission: 'expenses.create' },
      { name: 'Expense History', path: '/expense-history', roles: ['admin'], permission: 'expenses.view'   },
    ],
  },
  {
    name: 'Reports',
    path: '/reports',
    permission: 'reports.view',
  },
  {
    name: 'Settings',
    path: '/settings',
    permission: 'settings.view',
  },
];

export const NAV_ICONS = {
  Dashboard:      LayoutDashboard,
  'Quick Actions': Zap,
  Sales:          ShoppingCart,
  Products:       Package,
  Customers:      Users,
  Expenses:       CircleMinus,
  Purchases:      ShoppingCart,
  Suppliers:      Truck,
  Returns:        RotateCcw,
  Reports:        BarChart2,
  Settings:       Settings,
};
