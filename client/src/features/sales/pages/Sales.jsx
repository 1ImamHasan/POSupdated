import PageHeader from '@/components/layout/PageHeader';
import SectionCard from '@/components/layout/SectionCard';
import CartList from '@/features/sales/components/CartList';
import ProductSelector from '@/features/sales/components/ProductSelector';
import SaleSidebarPanel from '@/features/sales/components/SaleSidebarPanel';
import useSales from '@/features/sales/hooks/useSales';
import ErrorAlert from '@/components/ui/ErrorAlert';
import WalkInDueConfirmModal from '@/features/sales/components/WalkInDueConfirmModal';
import CheckoutSuccessModal from '@/features/sales/components/CheckoutSuccessModal';

export default function Sales() {
  const sales = useSales();

  return (
    <>
      {sales.showWalkInDueConfirm && (
        <WalkInDueConfirmModal
          walkInName={sales.walkInName}
          cartItems={sales.cartItems}
          onClose={() => sales.setShowWalkInDueConfirm(false)}
        />
      )}

      {/* ISS-071: Present post-checkout modal allowing cashier to view/print receipt or start new sale */}
      {sales.completedSale && (
        <CheckoutSuccessModal
          sale={sales.completedSale}
          onClose={() => sales.setCompletedSale(null)}
          onNewSale={() => sales.setCompletedSale(null)}
        />
      )}

      <div
        className={`space-y-3 ${sales.cartItems.length > 0 ? 'pb-24 lg:pb-0' : ''}`}
      >
        <PageHeader
          title="New Sale"
          subtitle="Create a new invoice"
          actionText="Sales History"
          actionTo="/sales-history"
        />
        <ErrorAlert message={sales.fetchError} onRetry={sales.retryFetch} />
        <SectionCard
          title="Create Sale"
          rightNode={
            sales.isLoading ? (
              <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-500">
                Loading...
              </span>
            ) : null
          }
        >
          <form
            id="sale-form"
            onSubmit={sales.handleSubmit}
            className="space-y-3"
          >
            <ProductSelector
              products={sales.products}
              selectedProductId={sales.selectedProductId}
              setSelectedProductId={sales.setSelectedProductId}
              error={sales.error}
              onRetry={null}
              quantity={sales.quantity}
              setQuantity={sales.setQuantity}
              selectedProduct={sales.selectedProduct}
              currentLineTotal={sales.currentLineTotal}
              getAvailableStock={sales.getAvailableStock}
              handleAddToCart={sales.handleAddToCart}
              handleClearCart={sales.handleClearCart}
              cartItems={sales.cartItems}
              isLoading={sales.isLoading}
            />
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr] lg:items-start">
              <CartList
                cartItems={sales.cartItems}
                handleRemoveCartItem={sales.handleRemoveCartItem}
                handleUpdateQuantity={sales.handleUpdateQuantity}
                cartTotal={sales.cartTotal}
                highlightedProductId={sales.lastAddedProductId}
              />
              <div className="lg:sticky lg:top-4">
                <SaleSidebarPanel
                  customers={sales.customers}
                  selectedCustomerId={sales.selectedCustomerId}
                  setSelectedCustomerId={sales.setSelectedCustomerId}
                  walkInName={sales.walkInName}
                  setWalkInName={sales.setWalkInName}
                  paymentMethod={sales.paymentMethod}
                  setPaymentMethod={sales.setPaymentMethod}
                  paidAmount={sales.paidAmount}
                  setPaidAmount={sales.setPaidAmount}
                  selectedCustomer={sales.selectedCustomer}
                  cartTotal={sales.cartTotal}
                  subtotalAmount={sales.subtotalAmount}
                  totalItems={sales.totalItems}
                  calculatedDue={sales.calculatedDue}
                  discountType={sales.discountType}
                  discountValue={sales.discountValue}
                  discountAmount={sales.discountAmount}
                  handleDiscountTypeChange={sales.handleDiscountTypeChange}
                  setDiscountValue={sales.setDiscountValue}
                  submitting={sales.submitting}
                  isLoading={sales.isLoading}
                  cartItems={sales.cartItems}
                />
              </div>
            </div>
          </form>
        </SectionCard>
      </div>

      {sales.cartItems.length > 0 && (
        <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white px-4 pt-3 pb-[max(0.75rem,calc(0.75rem+env(safe-area-inset-bottom,0px)))] shadow-[0_-4px_12px_rgba(0,0,0,0.08)]">
          <div className="flex items-center gap-3">
            <div className="shrink-0">
              <p className="text-[10px] font-medium uppercase tracking-wider text-gray-500">
                Total
              </p>
              <p className="text-lg font-bold text-gray-900">
                ৳{sales.cartTotal.toLocaleString()}
              </p>
            </div>
            <button
              type="submit"
              form="sale-form"
              disabled={sales.submitting || sales.isLoading}
              className="flex-1 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {sales.submitting ? 'Creating Sale...' : 'Create Sale'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
