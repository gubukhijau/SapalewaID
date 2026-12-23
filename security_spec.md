# SAPALEWA.ID Security Specification

## 1. Data Invariants
- Users can only read and modify their own profile (`users/{uid}`) and cannot change `role`, `active`, `uid`, or `createdAt`.
- Only verified admins (`isAdmin()` checking `admins/{uid}` or bootstrapped verified email `tutorial.cs4@gmail.com`) can grant admin roles, mutate catalog items, verify orders, create entitlements, or update project deliverables.
- Customers can create `orders` strictly with `status: 'UNPAID'` and `userId == request.auth.uid`; they cannot transition an order to `PAID` or `REFUNDED`.
- Protected digital product files (`productAssets/{productId}`) are readable strictly by `isAdmin()` or a verified buyer holding `entitlements/{request.auth.uid}_{productId}`.
- Every `project` belongs to a `userId` and `orderId`; `projects/{projectId}/updates/{updateId}` validates parent project existence and ownership via `get()`.
- All `allow list` rules on private collections (`orders`, `transactions`, `entitlements`, `projects`, `downloads`, `notifications`, `users`) evaluate `resource.data` against `request.auth.uid` or `isAdmin()`.
- Public blog reads are restricted to `status == 'published'` unless `isAdmin()`.
- Secret Tripay keys (`TRIPAY_API_KEY`, `TRIPAY_PRIVATE_KEY`, `TRIPAY_MERCHANT_CODE`) never enter Firestore or client bundles.

## 2. Adversarial "Dirty Dozen" Payloads
1. **Self-Admin Escalation**: Customer writes `users/{uid}` with `role: "ADMIN"`. Expected: `PERMISSION_DENIED`.
2. **Unverified Admin Email Spoof**: Caller sets email `tutorial.cs4@gmail.com` with `email_verified: false`. Expected: `PERMISSION_DENIED`.
3. **Payment Forgery**: Customer creates `orders/{id}` with `status: "PAID"`. Expected: `PERMISSION_DENIED`.
4. **Order Status Bypass**: Customer updates own order from `UNPAID` to `PAID`. Expected: `PERMISSION_DENIED`.
5. **Entitlement Forgery**: Customer creates `entitlements/{uid}_{productId}` directly. Expected: `PERMISSION_DENIED`.
6. **Unauthorized Asset Read**: Non-buyer reads `productAssets/{productId}`. Expected: `PERMISSION_DENIED`.
7. **Cross-Tenant Order Listing**: Customer queries `orders` without `where('userId', '==', uid)`. Expected: `PERMISSION_DENIED`.
8. **Shadow Field Injection**: Customer adds `isVerified: true` on `users/{uid}` update. Expected: `PERMISSION_DENIED`.
9. **ID Poisoning**: Write to `/products/` with a 1500-char ID or invalid symbols. Expected: `PERMISSION_DENIED`.
10. **Project Progress Tampering**: Customer updates `projects/{id}` `status` to `"File Siap Diunduh"` or edits `deliverableUrl`. Expected: `PERMISSION_DENIED`.
11. **Draft Blog Leak**: Public visitor queries `blogPosts` including drafts. Expected: `PERMISSION_DENIED`.
12. **Client Timestamp Forgery**: Creating an order with `createdAt` set to a forged past date instead of `request.time`. Expected: `PERMISSION_DENIED`.
