# Archived: Role-Based Access Control (RBAC)

## Status: Not active

This directory contains the RBAC permission matrix (`permissions.js`) that
was designed for a multi-role staff system (admin / cashier / store_keeper).

**It is currently disconnected from the application.** The `role` field was
deliberately removed from the `User` model (see
`server/scripts/cleanupLegacyRoleData.js`), and the app now operates in
single-tier mode: any authenticated, active user has full access to every
endpoint. `authMiddleware.js` only checks token validity and `isActive`.

This file is kept for reference in case multi-role staff accounts are
reintroduced in the future.

## To reactivate

1. Add `role: { type: String, enum: ['admin', 'cashier', 'store_keeper'], default: 'admin' }`
   back to `server/features/users/model/User.js`.
2. Move this file back to `server/features/auth/middleware/permissions.js`.
3. Import `requirePermission('some.permission')` in the relevant route files
   and add it to the middleware chain (see the JSDoc-style comments at the
   top of the file for the full permission matrix).
4. Update `authMiddleware.js` to include `role` in the `req.user` object
   (it currently only sets `_id`, `id`, `isActive`, `name`).
5. Restore permission-aware UI gating on the client — see
   `client/src/_archived-rbac/README.md`.

## Why archived instead of deleted

The matrix already encodes a well-thought-out permission model for this
business's roles. Deleting it would mean redesigning it from scratch if
multi-role access is ever needed again.
