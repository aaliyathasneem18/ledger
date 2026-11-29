# ClearLedger Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Strict Ownership**: Every expense under `/users/{userId}/expenses/{expenseId}` belongs exclusively to the authenticated, email-verified user whose `request.auth.uid == userId` and whose parent `/users/{userId}` document exists with `uid == request.auth.uid`.
2. **No Cross-User Leakage**: Unauthenticated callers and authenticated users with a different `uid` cannot read, list, create, update, or delete another user's profile or expenses.
3. **Strict Schema & Bounds**: Every expense must contain only the declared schema keys (`userId`, `amount`, `category`, `note`, `date`, `createdAt`, optional `updatedAt`), a positive `amount` (`> 0` and `<= 1000000`), an allowlisted `category`, a bounded `note` (`<= 80` chars), and a `YYYY-MM-DD` `date`.
4. **Temporal & Identity Integrity**: `createdAt` must equal `request.time` on creation and remain immutable on update. `userId` and `uid` must equal `request.auth.uid` and remain immutable.
5. **Path Hardening**: All single-document path variables (`userId`, `expenseId`) must match `^[a-zA-Z0-9_\-]+$` and `size() <= 128`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Read**: Anonymous client attempts `get` or `list` on `/users/userA/expenses`. -> `PERMISSION_DENIED`
2. **Cross-User Read**: Signed-in `userB` attempts `get` or `list` on `/users/userA/expenses`. -> `PERMISSION_DENIED`
3. **Cross-User Create**: Signed-in `userB` attempts `create` at `/users/userA/expenses/exp1` with `userId: "userB"`. -> `PERMISSION_DENIED`
4. **Identity Spoofing**: Signed-in `userA` attempts `create` at `/users/userA/expenses/exp1` with `userId: "userB"`. -> `PERMISSION_DENIED`
5. **Unverified Email Write**: Signed-in `userA` with `email_verified: false` attempts `create` on `/users/userA/expenses/exp1`. -> `PERMISSION_DENIED`
6. **Ghost Field / Shadow Write**: Signed-in `userA` includes extra key `isAdmin: true` in expense payload. -> `PERMISSION_DENIED`
7. **Negative / Zero Amount**: Signed-in `userA` submits `amount: -25` or `amount: 0`. -> `PERMISSION_DENIED`
8. **Invalid Category**: Signed-in `userA` submits `category: "Crypto"`. -> `PERMISSION_DENIED`
9. **Oversized Note (Denial of Wallet)**: Signed-in `userA` submits `note` of 5,000 characters (`> 80`). -> `PERMISSION_DENIED`
10. **Invalid Date Format**: Signed-in `userA` submits `date: "11/29/2026"` instead of `YYYY-MM-DD`. -> `PERMISSION_DENIED`
11. **Forged Timestamp**: Signed-in `userA` submits a backdated `createdAt` instead of `request.time`. -> `PERMISSION_DENIED`
12. **Path ID Poisoning**: Signed-in `userA` attempts write to `/users/userA/expenses/bad$id..with/chars` or >128 chars. -> `PERMISSION_DENIED`
