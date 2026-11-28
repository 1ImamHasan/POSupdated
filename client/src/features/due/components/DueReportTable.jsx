import {
  TableError,
  TableLoading,
  TableEmpty,
} from '@/components/ui/TableStates';
import DueReportCard from './DueReportCard';
import DueReportTableDesktop from './DueReportTableDesktop';

export default function DueReportTable({
  loading,
  filteredCustomers,
  error,
  ...rest
}) {
  if (error) return <TableError message={error} />;
  if (loading) return <TableLoading message="Loading customer due report..." />;
  if (!filteredCustomers || filteredCustomers.length === 0)
    return (
      <TableEmpty
        title="No due customers found"
        subtitle="Try adjusting your filters."
      />
    );

  return (
    <>
      <DueReportCard
        customers={filteredCustomers}
        filteredCustomers={filteredCustomers}
        {...rest}
      />
      <DueReportTableDesktop filteredCustomers={filteredCustomers} {...rest} />
    </>
  );
}
