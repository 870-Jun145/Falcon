# Security Specification — Falcon Pacific Migori County Youth Movement

## 1. Data Invariants
1. **Default Deny**: No read or write is allowed unless explicitly matched and validated.
2. **Public Catalog vs Private PII Separation**: Only non-PII organizational content (`siteConfig/public`, published `programmes`, `projects`, `opportunities`, `events`, `announcements`, `leadership`, `partners`) may be read publicly. All records containing `email`, `phone`, or personal statements (`membershipApplications`, `opportunityApplications`, `eventRegistrations`, `enquiries`) are strictly restricted to their `ownerId` or `isAdmin()`.
3. **Verified Identity**: All write operations require `request.auth != null && request.auth.token.email_verified == true`.
4. **Immutable Ownership & Timestamps**: On create, `ownerId == request.auth.uid` (or `createdBy == request.auth.uid`), `createdAt == request.time`, and `updatedAt == request.time`. On update, `ownerId`/`createdAt` cannot change and `updatedAt == request.time`.
5. **No Self-Assigned Admin or Approval Status**: Non-admins cannot create `admins/*` docs, cannot set `published: true` on opportunity submissions, and cannot set `status: 'Approved'` on membership applications.
6. **Bootstrapped Admin Verification**: Admin email check requires `request.auth.token.email == 'bajonbrown@gmail.com' && request.auth.token.email_verified == true`.
7. **Strict Key Allowlists & Size Bounds**: Every create validates `hasAll` + `hasOnly`, every string enforces `.size()` limits, every array enforces `.size()` limits and first-element typing, and every single-document ID enforces `isValidId()`.
8. **Secure List Queries**: Public `list` rules enforce `resource.data.published == true || isAdmin()`; PII `list` rules enforce `(isSignedIn() && resource.data.ownerId == request.auth.uid) || isAdmin()`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Email Spoofing Admin Write**: Auth token has `email: "bajonbrown@gmail.com"`, `email_verified: false` attempting write to `/programmes/p1`. -> Expected: `PERMISSION_DENIED`.
2. **Self-Approved Membership**: Authenticated user creates `/membershipApplications/m1` with `status: "Approved"`. -> Expected: `PERMISSION_DENIED`.
3. **Shadow Field Injection**: User creates `/enquiries/e1` with extra field `isPriorityAdmin: true`. -> Expected: `PERMISSION_DENIED`.
4. **Cross-User PII Read**: User B attempts `get` on `/membershipApplications/userA_app`. -> Expected: `PERMISSION_DENIED`.
5. **Unscoped List Scraping**: User B attempts `list` on `/membershipApplications` without `where('ownerId', '==', userB.uid)`. -> Expected: `PERMISSION_DENIED`.
6. **Spoofed Owner ID**: User A creates `/eventRegistrations/r1` with `ownerId: "userB"`. -> Expected: `PERMISSION_DENIED`.
7. **Self-Published Opportunity**: Non-admin creates `/opportunities/o1` with `published: true`. -> Expected: `PERMISSION_DENIED`.
8. **ID Poisoning**: Creating `/enquiries/` with a 500-character ID containing invalid symbols `../../hack`. -> Expected: `PERMISSION_DENIED`.
9. **Client Timestamp Forgery**: Creating `/membershipApplications/m2` with hardcoded `createdAt` not equal to `request.time`. -> Expected: `PERMISSION_DENIED`.
10. **Oversized String DoW**: Submitting `/enquiries/e2` with a 50KB `message`. -> Expected: `PERMISSION_DENIED`.
11. **Admin Privilege Escalation**: Non-admin writes `/admins/{uid}` with `role: "Super Admin"`. -> Expected: `PERMISSION_DENIED`.
12. **Terminal State Hijack / Invalid Type Update**: Non-admin updates `/eventRegistrations/r1` setting `status: 123` or changing `eventId`. -> Expected: `PERMISSION_DENIED`.

## 3. Verification Note
Rules are statically verified via `@firebase/eslint-plugin-security-rules` and audited line-by-line against all 12 scenarios above before deploying via `DeployRules`.
