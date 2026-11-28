import Combobox from '@/components/ui/Combobox';

export default function SupplierCombobox({
  suppliers,
  selectedSupplierId,
  onSelect, // (id, name) => void
}) {
  const options = suppliers.map(s => ({
    id: s._id,
    label: s.name,
    subLabel: s.phone || '',
    searchable: `${s.name} ${s.phone || ''}`,
  }));

  function handleChange(id) {
    const found = suppliers.find(s => s._id === id);
    onSelect(found?._id || '', found?.name || '');
  }

  return (
    <Combobox
      options={options}
      value={selectedSupplierId}
      onChange={handleChange}
      placeholder="Search supplier by name or phone..."
      noResultsText="No matching suppliers"
    />
  );
}
