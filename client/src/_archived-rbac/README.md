# Archived: Client-side permission hook

## Status: Not active / unused

`usePermission.js` was built to pair with the backend RBAC matrix
(see `server/_archived-rbac/`). It is currently **not imported anywhere**
in the app — the `<Can>` component (`client/src/components/ui/Can.jsx`)
was simplified to always render its children instead of calling this hook,
because the backend no longer enforces per-role permissions (see that
archive's README for why).

`<Can permission="...">` wrappers are still present throughout the
codebase (Products, Sales, Suppliers components) as inert, harmless
markers of original intent — they always render their children today.
They were left in place rather than stripped out, since removing them
touches many files for no functional gain while the app is single-tier.

## To reactivate

1. Restore the backend RBAC system first (see `server/_archived-rbac/README.md`).
2. Move this file back to `client/src/hooks/usePermission.js`.
3. Update `Can.jsx` to call `usePermission().can(permission)` instead of
   always rendering children.
4. The existing `<Can permission="...">` usages across the codebase will
   then start actually gating UI — no changes needed there since the
   permission strings were kept in sync with `PERMISSIONS` in the backend
   matrix.
