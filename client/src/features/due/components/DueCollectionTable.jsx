import {
  TableError,
  TableLoading,
  TableEmpty,
} from '@/components/ui/TableStates';
import DueCollectionCard from './DueCollectionCard';
import DueCollectionTableDesktop from './DueCollectionTableDesktop';

export default function DueCollectionTable({
  dueSales,
  loading,
  error,
  ...rest
}) {
  if (error) return <TableError message={error} />;
  if (loading) return <TableLoading message="Loading due sales..." />;
  if (dueSales.length === 0) return <TableEmpty title="No due sales found" subtitle="All dues have been collected." />;

  return (
    <div className="w-full">
      <DueCollectionCard dueSales={dueSales} {...rest} />
      <DueCollectionTableDesktop dueSales={dueSales} {...rest} />
    </div>
  );
}
