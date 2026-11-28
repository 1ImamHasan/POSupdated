/**
 * Reusable DataTable wrapper
 * Usage:
 * <DataTable columns={['Name', 'Price', 'Action']} ariaLabel="Products table">
 *   {rows.map(row => <tr key={row.id}>...</tr>)}
 * </DataTable>
 */
export default function DataTable({ columns = [], children, className = '', ariaLabel = 'Data table', caption = '' }) {
  return (
    // ISS-060: Added overflow-x-auto to prevent horizontal table clipping at lg (1024px) breakpoint
    <div
      className={`hidden overflow-x-auto rounded-xl border border-gray-200 p-1 lg:block ${className}`}
    >
      <table className="w-full table-auto bg-white min-w-[640px]" aria-label={ariaLabel}>
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="border-b border-gray-200 bg-gray-50">
          <tr className="text-left text-xs font-semibold uppercase text-gray-600">
            {columns.map((col, i) => (
              <th key={i} scope="col" className="py-3 pr-4 first:pl-3">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">{children}</tbody>
      </table>
    </div>
  );
}

/**
 * Reusable table row cell
 */
export function Td({ children, className = '' }) {
  return (
    <td className={`py-3 pr-4 first:pl-3 text-sm text-gray-700 ${className}`}>
      {children}
    </td>
  );
}
