import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '@/components/layout/PageHeader';
import SectionCard from '@/components/layout/SectionCard';
import PurchaseForm from '@/features/purchases/components/PurchaseForm';
import PricingAlertBanner from '@/features/purchases/components/PricingAlertBanner';
import PricingAssistantDialog from '@/components/ui/PricingAssistantDialog';
import usePurchaseForm from '@/features/purchases/hooks/usePurchaseForm';
import { getAllProducts, getProductById, updateProductById } from '@/features/products/api/productsApi';
import { getErrorMessage, logError } from '@/utils/error';
import { useConfirm } from '@/context/ConfirmContext';
import { useToast } from '@/context/ToastContext';

export default function AddPurchase() {
  const [products, setProducts] = useState([]);
  const [dialogProduct, setDialogProduct] = useState(null); // full Product doc, or null if closed
  const navigate = useNavigate();
  const confirm  = useConfirm();
  const toast    = useToast();

  useEffect(() => {
    getAllProducts()
      .then(setProducts)
      .catch(err => logError('AddPurchase.getAllProducts', err));
  }, []);

  const form = usePurchaseForm(products);
  const { pricingAlerts } = form;

  async function handleUpdateSalePrice(alert) {
    try {
      const product = await getProductById(alert.product);
      setDialogProduct(product);
    } catch (err) {
      logError('AddPurchase.getProductById', err);
      toast.error(getErrorMessage(err));
    }
  }

  function dismissAlert(productId) {
    form.setPricingAlerts?.(prev => prev.filter(a => a.product !== productId));
  }

  async function handleDialogConfirm(newSalePrice, preview) {
    // Never block the save — just warn and ask for confirmation on a loss.
    if (preview?.status === 'loss') {
      const confirmed = await confirm(
        'This product will be sold below its purchase cost. Do you want to continue?',
        { title: 'Selling at a Loss', variant: 'warning', confirmText: 'Continue' }
      );
      if (!confirmed) return;
    }

    try {
      await updateProductById(dialogProduct._id, {
        name:     dialogProduct.name,
        category: dialogProduct.category,
        unit:     dialogProduct.unit,
        barcode:  dialogProduct.barcode,
        salePrice: newSalePrice,
      });
      toast.success('Sale price updated');
      dismissAlert(dialogProduct._id);
      setDialogProduct(null);
    } catch (err) {
      logError('AddPurchase.updateProductById', err);
      toast.error(getErrorMessage(err));
    }
  }

  const hasAlerts = pricingAlerts && pricingAlerts.length > 0;

  return (
    <div className="space-y-3">
      <PageHeader
        title="Record Purchase"
        subtitle="Add stock from supplier"
        actionText="Purchase History"
        actionTo="/purchase-history"
      />

      {hasAlerts ? (
        <SectionCard title="Purchase Recorded">
          <p className="mb-3 text-sm text-gray-600">
            Stock has been updated. Review the pricing notes below before continuing.
          </p>
          <PricingAlertBanner
            alerts={pricingAlerts}
            onUpdateSalePrice={handleUpdateSalePrice}
            onDismiss={() => navigate('/purchase-history')}
          />
        </SectionCard>
      ) : (
        <SectionCard title="Purchase Details">
          <PurchaseForm {...form} products={products} />
        </SectionCard>
      )}

      <PricingAssistantDialog
        isOpen={!!dialogProduct}
        onClose={() => setDialogProduct(null)}
        onConfirm={handleDialogConfirm}
        productId={dialogProduct?._id}
        productName={dialogProduct?.name}
        initialSalePrice={dialogProduct?.salePrice}
      />
    </div>
  );
}
