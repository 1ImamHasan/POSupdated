import SaleCustomerForm from './SaleCustomerForm';
import SaleSummary from './SaleSummary';
import SaleActionPanel from './SaleActionPanel';
import DiscountPanel from './DiscountPanel';

export default function SaleSidebarPanel({
  customers,
  selectedCustomerId, setSelectedCustomerId,
  walkInName,         setWalkInName,
  paymentMethod,      setPaymentMethod,
  paidAmount,         setPaidAmount,
  selectedCustomer,
  cartTotal, subtotalAmount, totalItems, calculatedDue,
  discountType, discountValue, discountAmount,
  handleDiscountTypeChange, setDiscountValue,
  submitting, isLoading, cartItems,
}) {
  return (
    <div className="flex min-h-0 flex-col gap-2">
      <SaleCustomerForm
        customers={customers}
        selectedCustomerId={selectedCustomerId}
        setSelectedCustomerId={setSelectedCustomerId}
        walkInName={walkInName}
        setWalkInName={setWalkInName}
        paymentMethod={paymentMethod}
        setPaymentMethod={setPaymentMethod}
        paidAmount={paidAmount}
        setPaidAmount={setPaidAmount}
        selectedCustomer={selectedCustomer}
        cartTotal={cartTotal}
      />

      <DiscountPanel
        discountType={discountType}
        discountValue={discountValue}
        discountAmount={discountAmount}
        subtotalAmount={subtotalAmount}
        handleDiscountTypeChange={handleDiscountTypeChange}
        setDiscountValue={setDiscountValue}
      />

      <SaleSummary
        totalItems={totalItems}
        cartTotal={cartTotal}
        subtotalAmount={subtotalAmount}
        discountAmount={discountAmount}
        calculatedDue={calculatedDue}
      />

      <div className="hidden lg:block">
        <SaleActionPanel
          submitting={submitting}
          isLoading={isLoading}
          cartItems={cartItems}
        />
      </div>
    </div>
  );
}
