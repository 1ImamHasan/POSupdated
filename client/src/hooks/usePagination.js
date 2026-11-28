import { useState, useEffect, useMemo } from 'react';

/**
 * usePagination — client-side pagination helper.
 * Resets to page 1 when resetKey changes (e.g. search/filter change).
 */
export default function usePagination(items = [], pageSize = 10, resetKey = null) {
  const [page, setPage] = useState(1);

  // Reset page when filter/search changes
  useEffect(() => { setPage(1); }, [resetKey]);

  const totalPages = useMemo(
    () => Math.ceil(items.length / pageSize),
    [items.length, pageSize]
  );

  const paginated = useMemo(
    () => items.slice((page - 1) * pageSize, page * pageSize),
    [items, page, pageSize]
  );

  const goToPage = (n) => {
    if (n >= 1 && n <= totalPages) setPage(n);
  };

  return { page, setPage, goToPage, totalPages, paginated };
}
