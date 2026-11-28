import useSalesData from './useSalesData';
import useSaleForm from './useSaleForm';

export default function useSales() {
  const {
    products,
    customers,
    isLoading,
    error,
    fetchProducts,
    fetchInitialData,
  } = useSalesData();

  const form = useSaleForm(products, fetchProducts);

  return {
    products,
    customers,
    isLoading,
    fetchError: error,
    retryFetch: fetchInitialData,
    ...form,
    // form.error (validation) wins over fetch error
  };
}
