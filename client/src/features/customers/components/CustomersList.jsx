import { Link } from 'react-router-dom';
import DataTable, { Td } from '@/components/ui/DataTable';
import { TableLoading, TableEmpty } from '@/components/ui/TableStates';

const COLUMNS = ['Customer ID', 'Name', 'Phone', 'Due', 'Action'];

export default function CustomersList({ customers, loading }) {
  if (loading) return <TableLoading rows={5} cols={5} />;

  if (customers.length === 0)
    return (
      <TableEmpty
        title="No customers found"
        subtitle="Try adjusting your search or add a new customer."
      />
    );

  return (
    <div className="w-full">
      <div className="space-y-3 lg:hidden">
        {customers.map(customer => (
          <div
            key={customer._id}
            className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
          >
            <div className="border-b pb-2 mb-3 flex items-start justify-between">
              <div>
                <h4 className="font-semibold text-gray-800">{customer.name}</h4>
                <p className="text-xs text-gray-500 mt-0.5">
                  {customer.customerId} | {customer.phone}
                </p>
              </div>
              {Number(customer.totalDue || 0) > 0 && (
                <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-600">
                  Due
                </span>
              )}
            </div>
            {customer.address && (
              <p className="text-xs text-gray-500 mb-3">{customer.address}</p>
            )}
            <div className="flex gap-2">
              <Link
                to={`/customers/${customer._id}`}
                className="flex-1 rounded-xl bg-blue-600 px-3 py-2 text-center text-xs font-medium text-white hover:bg-blue-700"
              >
                Details
              </Link>
              <Link
                to={`/edit-customer/${customer._id}`}
                className="flex-1 rounded-xl border border-gray-300 px-3 py-2 text-center text-xs font-medium text-gray-700 hover:bg-gray-100"
              >
                Edit
              </Link>
            </div>
          </div>
        ))}
      </div>

      <DataTable columns={COLUMNS}>
        {customers.map(customer => (
          <tr key={customer._id} className="hover:bg-gray-50">
            <Td className="font-medium">{customer.customerId}</Td>
            <Td>{customer.name}</Td>
            <Td>{customer.phone}</Td>
            <Td>
              {Number(customer.totalDue || 0) > 0 ? (
                <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-600">
                  ৳{Number(customer.totalDue).toLocaleString()}
                </span>
              ) : (
                <span className="text-xs text-green-600 font-medium">Clear</span>
              )}
            </Td>
            <Td>
              <div className="flex gap-2">
                <Link
                  to={`/customers/${customer._id}`}
                  className="rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                >
                  Details
                </Link>
                <Link
                  to={`/edit-customer/${customer._id}`}
                  className="rounded-xl border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
                >
                  Edit
                </Link>
              </div>
            </Td>
          </tr>
        ))}
      </DataTable>
    </div>
  );
}
