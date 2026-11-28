import { getErrorMessage } from '@/utils/error';
import { useEffect, useMemo, useState } from 'react';
import { getInvoiceById } from '@/features/invoice/api/invoiceApi';
import {
  getFormattedDate,
  getInvoiceItemCount,
  getInvoiceItems,
  getInvoiceTotalQuantity,
} from '@/features/invoice/utils/invoiceUtils';
import { formatCurrency as _formatCurrency } from '@/utils/format';
import { useSettingsContext } from '@/context/SettingsContext';

export default function useInvoice(id) {
  const [sale, setSale]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const { settings: shopSettings } = useSettingsContext();

  useEffect(() => {
    if (!id) { setLoading(false); setError('Invoice ID missing.'); return; }
    fetchSale();
  }, [id]);

  async function fetchSale() {
    try {
      setLoading(true);
      setError('');
      const saleData = await getInvoiceById(id);
      setSale(saleData);
    } catch (err) {
      setError(getErrorMessage(err));
      setSale(null);
    } finally {
      setLoading(false);
    }
  }

  function formatCurrency(amount) {
    return _formatCurrency(amount, shopSettings.currencySymbol || '৳');
  }

  const invoiceNumber = useMemo(() => {
    if (sale?.invoiceNumber) return sale.invoiceNumber;
    if (!sale?._id) return 'N/A';
    return `${shopSettings.invoicePrefix || 'INV'}-${sale._id.slice(-6).toUpperCase()}`;
  }, [sale, shopSettings.invoicePrefix]);

  const formattedDate  = useMemo(() => getFormattedDate(sale),               [sale]);
  const items          = useMemo(() => getInvoiceItems(sale),                 [sale]);
  const itemCount      = useMemo(() => getInvoiceItemCount(sale, items),      [sale, items]);
  const totalQuantity  = useMemo(() => getInvoiceTotalQuantity(sale, items),  [sale, items]);

  return {
    sale, loading, error, shopSettings,
    handlePrint: () => window.print(),
    fetchSale, invoiceNumber, formattedDate,
    items, itemCount, totalQuantity,
    customerName:  sale?.customerName  || 'Walk-in Customer',
    customerId:    sale?.customerId    || 'WALK-IN',
    customerPhone: sale?.customerPhone || '-',
    paymentMethod: sale?.paymentMethod || '-',
    paymentStatus: sale?.paymentStatus || 'Due',
    subtotalAmount: Number(sale?.subtotalAmount || sale?.totalAmount || 0),
    discountType:   sale?.discountType  || 'none',
    discountValue:  Number(sale?.discountValue  || 0),
    discountAmount: Number(sale?.discountAmount || 0),
    totalAmount:   Number(sale?.totalAmount  || 0),
    paidAmount:    Number(sale?.paidAmount   || 0),
    dueAmount:     Number(sale?.dueAmount    || 0),
    grossProfit:   Number(sale?.grossProfit  || 0),
    formatCurrency,
  };
}
