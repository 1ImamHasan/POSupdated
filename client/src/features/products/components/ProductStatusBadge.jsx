export default function ProductStatusBadge({ isLowStock }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
        isLowStock ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
      }`}
    >
      {isLowStock ? 'Low Stock' : 'In Stock'}
    </span>
  );
}
