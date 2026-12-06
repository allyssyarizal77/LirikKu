# LirikKu Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **PII Isolation**: User profiles (`/users/{userId}`) contain emails and PDPA consent status; reads are strictly restricted to the owning user (`request.auth.uid == userId`) or a verified Admin.
2. **Self-Assigned Role Prevention**: A regular user creating or updating their own `/users/{userId}` document cannot assign `role: "Admin"` or modify their `role` or `status` fields.
3. **Song Ownership & Sharing ACL**: Songs (`/songs/{songId}`) can only be read by their `ownerId`, users listed in `sharedWithUids`, or a verified Admin.
4. **Tiered Updates on Songs**: Owners and Admins can edit all non-immutable song fields (including sharing ACLs). Collaborators in `editorUids` can only update content fields (`title`, `genre`, `keyRoot`, `keyMode`, `bpm`, `timeSignature`, `language`, `status`, `description`, `tags`, `sections`, `updatedAt`) and can never alter `ownerId`, `ownerName`, `sharedWithUids`, `editorUids`, `isDemo`, or `createdAt`. Viewers have strictly read-only access.
5. **Master Gate on Revisions**: `/songs/{songId}/revisions/{revisionId}` fetches the parent `/songs/{songId}` document to confirm membership/editor privileges before allowing reads or creates.
6. **Temporal Integrity & Immutability**: `createdAt` must equal `request.time` on create and remain immutable on update. `updatedAt` must equal `request.time` on create and update. `ownerId` is immutable after create.
7. **Bounded Arrays & Strict Schemas**: `tags.size() <= 10`, `sections.size() <= 30`, `sharedWithUids.size() <= 20`, `editorUids.size() <= 20`, and strict `hasAll` / `hasOnly` key allowlists prevent shadow fields.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Self-Escalation to Admin on User Create**: `{ "uid": "u1", "role": "Admin", ... }` by non-admin user `u1`.
2. **Shadow Field Injection ("Ghost Field") on Song Create**: Valid song payload + `"isVerified": true`.
3. **Identity Spoofing on Song Create**: `ownerId: "victim_uid"` while authenticated as `"attacker_uid"`.
4. **Cross-User PII Read**: Authenticated user `u2` attempting `get /users/u1`.
5. **Viewer Write Attempt**: Collaborator in `sharedWithUids` (not in `editorUids`) attempting to update `/songs/s1`.
6. **Editor ACL Hijack**: Collaborator in `editorUids` attempting to modify `ownerId` or `editorUids`.
7. **ID Poisoning**: Creating `/songs/<200-char-junk-id>` or `/songs/bad id!@#`.
8. **Tag Array Exhaustion**: Song payload with 11 tags (`tags.size() > 10`).
9. **Client Timestamp Forgery**: Creating a song with a backdated client timestamp instead of `request.time`.
10. **Orphaned Revision Creation**: Creating `/songs/nonexistent_song/revisions/r1`.
11. **Non-Admin Demo Reset / Persona Mapping**: Non-admin attempting to write `/personaMappings/daniel`.
12. **Unverified Email Write**: Authenticated token with `email_verified: false` attempting a write to `/songs/s1`.
