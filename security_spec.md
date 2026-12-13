# Security Specification — AJALA BUILDING MATERIALS

## 1. Data Invariants
1. **Product Catalog Integrity**: Only verified administrators (`isAdmin()`) may create, update, or delete `/products/{productId}`, `/siteContent/{docId}`, or `/testimonials/{testimonialId}`.
2. **PII Isolation**: Customer PII (`email`, `phone`, `deliveryAddress`) in `/enquiries`, `/quotations`, `/orders`, and `/users` can never be read or listed by unauthenticated users or non-owning authenticated customers.
3. **Public Order Tracking Isolation**: `/orderTracking/{trackingCode}` stores zero PII (`trackingCode`, `recordType`, `status`, `city`, `itemCount`, `summaryLabel`, `updatedAt`), permits single-document `get` only (`allow list: if false`), and requires an atomic batch write with its parent record.
4. **Line-Item Ownership & Master Gate**: Subcollection `/quotations/{quoteId}/items/{itemId}` and `/orders/{orderId}/items/{itemId}` verify parent document existence via `existsAfter` / `get` and enforce identical `customerUid` ownership.
5. **Identity & Temporal Integrity**: Authenticated writes require `request.auth.token.email_verified == true`. `customerUid` must equal `request.auth.uid` when signed in or `""` when submitted by a guest. All `createdAt`/`updatedAt` timestamps must equal `request.time`.
6. **Terminal State & Action Partitioning**: Customer updates on `/quotations` are restricted exclusively to transitioning `status` from `'quoted'` to `'accepted'` or `'declined'` via `affectedKeys().hasOnly(['status', 'updatedAt'])`; all admin overrides require `isAdmin()`.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Product Creation**: Guest attempts `create` on `/products/prod_1`.
2. **Non-Admin Product Price Tampering**: Verified non-admin customer attempts `update` on `/products/prod_1` changing `priceNgn` to `1`.
3. **Shadow Field Injection on Enquiry**: Client sends `enquiry` payload with extra ghost field `isApproved: true` (blocked by `hasOnly`).
4. **Oversized ID Poisoning**: Client writes document with 200-character or punctuation-filled ID `/enquiries/bad!id*200...`.
5. **PII Scraping via List Query**: Non-admin authenticated customer executes `list` on `/enquiries` without `where('customerUid', '==', uid)` or attempts to read another user's enquiry.
6. **Order Tracking Enumeration**: Unauthenticated user executes `list` on `/orderTracking` (`allow list: if false`).
7. **Status Shortcutting on Enquiry Create**: Guest creates an enquiry with `status: 'resolved'` instead of `'pending'`.
8. **Spoofed Customer UID**: Guest or attacker creates an order with `customerUid: 'victim_uid_123'`.
9. **Timestamp Forgery**: Client creates a quotation with backdated `createdAt` not equal to `request.time`.
10. **Self-Assigned Admin Escalation**: Authenticated customer attempts `create` on `/admins/{uid}` with `role: 'owner'`.
11. **Unverified Email Admin Spoof**: Attacker signs in with `email == 'erimiposioluwaajala@gmail.com'` but `email_verified: false`.
12. **Terminal State Mutation by Customer**: Customer attempts to alter `quotedTotalNgn` or change an already `'accepted'` quotation back to `'pending'`.
