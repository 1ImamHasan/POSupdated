import { useNavigate } from 'react-router-dom';
import DataTable, { Td } from '@/components/ui/DataTable';
import { getDueTone, formatDate } from '@/features/due/utils/dueUtils';
import { formatCurrency } from '@/utils/format';

const COLUMNS = [
  'Customer ID', 'Customer Name', 'Phone',
  'Sales', 'Total Sales', 'Paid', 'Due', 'Last Sale',
];

export default function DueReportTableDesktop({ filteredCustomers }) {
  const navigate = useNavigate();

  return (
    <DataTable columns={COLUMNS}>
      {filteredCustomers.map(customer => (
        <tr
          key={`${customer.customerId}-${customer.customerPhone}`}
          onClick={() => navigate(`/customers/${customer.customerMongoId || customer.customerId}`)}
          className="cursor-pointer hover:bg-blue-50"
        >
          <Td className="font-medium text-gray-800">{customer.customerId}</Td>
          <Td>{customer.customerName}</Td>
          <Td>{customer.customerPhone}</Td>
          <Td>{customer.totalSalesCount}</Td>
          <Td>{formatCurrency(customer.totalSalesAmount)}</Td>
          <Td className="font-medium text-green-700">{formatCurrency(customer.totalPaid)}</Td>
          <Td>
            <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getDueTone(customer.totalDue)}`}>
              {formatCurrency(customer.totalDue)}
            </span>
          </Td>
          <Td>{formatDate(customer.lastSaleDate)}</Td>
        </tr>
      ))}
    </DataTable>
  );
}
