# Specification

## Summary
**Goal:** Enable granting and managing admin access via Internet Identity Principal IDs, and ensure admin menu changes (prices/items/availability) reflect promptly for customers.

**Planned changes:**
- Add a non-admin `/admin/*` access screen/flow that explains admin access is based on Internet Identity Principal ID (not Gmail), shows the signed-in user’s Principal ID in a copyable field, and confirms successful copy (English text only).
- Expose backend methods `isCallerAdmin()` and `assignCallerUserRole(principal, role)` for frontend use; restrict role assignment to admins and persist the admin allowlist across canister upgrades.
- Confirm/adjust the admin menu management UI so admins can edit prices, create/edit/delete items, and toggle availability, with saved changes appearing on the customer menu after normal navigation (no hard refresh).

**User-visible outcome:** Non-admin users attempting to access admin pages are guided to share their Principal ID with an existing admin; admins can grant admin to a Principal ID, and menu updates made in the admin UI show up for customers without requiring a manual browser refresh.
