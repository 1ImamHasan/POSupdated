import Combobox from '@/components/ui/Combobox';

export default function ProductCombobox({
  products,
  selectedProductId,
  setSelectedProductId,
}) {
  const options = products.map(p => ({
    id: p._id,
    label: p.name,
    subLabel: `${p.stock} ${p.unit}`,
    searchable: `${p.name} ${p.barcode || ''}`,
  }));

  return (
    <Combobox
      options={options}
      value={selectedProductId}
      onChange={setSelectedProductId}
      placeholder="Search product by name..."
      noResultsText="No matching products"
    />
  );
}
