import Combobox from '@/components/ui/Combobox';

export default function CustomerCombobox({
  customers,
  selectedCustomerId,
  setSelectedCustomerId,
}) {
  const options = [
    { id: '', label: 'Walk-in Customer', searchable: 'walk-in customer' },
    ...customers.map(c => ({
      id: c._id,
      label: `${c.customerId} - ${c.name}`,
      subLabel: c.phone || '',
      searchable: `${c.customerId} ${c.name} ${c.phone || ''}`,
    })),
  ];

  return (
    <Combobox
      options={options}
      value={selectedCustomerId}
      onChange={setSelectedCustomerId}
      placeholder="Search customer by name or phone..."
      noResultsText="No matching customers"
    />
  );
}
