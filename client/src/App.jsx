import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { SettingsProvider } from './context/SettingsContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ConfirmProvider } from './context/ConfirmContext';
import { DashboardDataProvider } from './context/DashboardDataContext';
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './features/auth/ProtectedRoute';

const Login             = lazy(() => import('./features/auth/pages/Login'));
const Dashboard         = lazy(() => import('./features/dashboard/pages/Dashboard'));
const Products          = lazy(() => import('./features/products/pages/Products'));
const AddProduct        = lazy(() => import('./features/products/pages/AddProduct'));
const BarcodeStickerPage= lazy(() => import('./features/products/pages/BarcodeStickerPage'));
const Sales             = lazy(() => import('./features/sales/pages/Sales'));
const SalesHistory      = lazy(() => import('./features/sales/pages/SalesHistory'));
const Customers         = lazy(() => import('./features/customers/pages/Customers'));
const AddCustomer       = lazy(() => import('./features/customers/pages/AddCustomer'));
const CustomerDetails   = lazy(() => import('./features/customers/pages/CustomerDetails'));
const CustomerDueReport = lazy(() => import('./features/due/pages/CustomerDueReport'));
const DueCollection     = lazy(() => import('./features/due/pages/DueCollection'));
const Reports           = lazy(() => import('./features/reports/pages/Reports'));
const Expenses          = lazy(() => import('./features/expenses/pages/Expenses'));
const ExpenseHistory    = lazy(() => import('./features/expenses/pages/ExpenseHistory'));
const InvoicePage       = lazy(() => import('./features/invoice/pages/InvoicePage'));
const Settings          = lazy(() => import('./features/settings/pages/Settings'));
const Profile           = lazy(() => import('./features/auth/pages/Profile'));
const NotFound          = lazy(() => import('./features/not-found/NotFound'));
const AddPurchase       = lazy(() => import('./features/purchases/pages/AddPurchase'));
const PurchaseHistory   = lazy(() => import('./features/purchases/pages/PurchaseHistory'));
const SaleReturn        = lazy(() => import('./features/returns/pages/SaleReturn'));
const ReturnHistory     = lazy(() => import('./features/returns/pages/ReturnHistory'));
const Suppliers         = lazy(() => import('./features/suppliers/pages/Suppliers'));
const AddSupplier       = lazy(() => import('./features/suppliers/pages/AddSupplier'));

function PageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        <p className="text-sm text-gray-500">Loading...</p>
      </div>
    </div>
  );
}

function R({ children }) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <SettingsProvider>
          <DashboardDataProvider>
            <ConfirmProvider>
              <BrowserRouter>
                <Suspense fallback={<PageLoader />}>
                  <Routes>
                    <Route path="/login"        element={<Login />} />
                    <Route path="/invoice/:id"  element={<R><InvoicePage /></R>} />
                    <Route path="/" element={<R><DashboardLayout /></R>}>
                      <Route index                    element={<Dashboard />} />
                      <Route path="products"          element={<Products />} />
                      <Route path="add-product"       element={<AddProduct />} />
                      <Route path="edit-product/:id"  element={<AddProduct />} />
                      <Route path="barcode-stickers"  element={<BarcodeStickerPage />} />
                      <Route path="sales"             element={<Sales />} />
                      <Route path="sales-history"     element={<SalesHistory />} />
                      <Route path="customers"         element={<Customers />} />
                      <Route path="add-customer"      element={<AddCustomer />} />
                      <Route path="edit-customer/:id" element={<AddCustomer />} />
                      <Route path="customers/:id"     element={<CustomerDetails />} />
                      <Route path="due-collection"    element={<DueCollection />} />
                      <Route path="customer-due-report" element={<CustomerDueReport />} />
                      <Route path="expenses"          element={<Expenses />} />
                      <Route path="expense-history"   element={<ExpenseHistory />} />
                      <Route path="reports"           element={<Reports />} />
                      <Route path="settings"          element={<Settings />} />
                      <Route path="profile"           element={<Profile />} />
                      <Route path="add-purchase"      element={<AddPurchase />} />
                      <Route path="purchase-history"  element={<PurchaseHistory />} />
                      <Route path="sale-return/:saleId" element={<SaleReturn />} />
                      <Route path="return-history"    element={<ReturnHistory />} />
                      <Route path="suppliers"         element={<Suppliers />} />
                      <Route path="add-supplier"      element={<AddSupplier />} />
                      <Route path="edit-supplier/:id" element={<AddSupplier />} />
                    </Route>
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </Suspense>
              </BrowserRouter>
            </ConfirmProvider>
          </DashboardDataProvider>
        </SettingsProvider>
      </ToastProvider>
    </AuthProvider>
  );
}
