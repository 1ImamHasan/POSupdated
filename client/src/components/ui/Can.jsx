import React from 'react';
import usePermission from '@/hooks/usePermission';

/**
 * Permission-aware UI gate.
 * Renders children only if current user has the required permission.
 *
 * Usage:
 * <Can permission="products.delete">
 *   <DeleteButton />
 * </Can>
 */
export default function Can({ permission, children, fallback = null }) {
  const { can } = usePermission();
  if (permission && !can(permission)) {
    return fallback;
  }
  return children;
}
