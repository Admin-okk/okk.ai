# Guarded auto-merge smoke test

This documentation-only pull request validates the guarded auto-merge workflow wiring.

Expected behavior:
- CI must complete successfully for the exact PR head SHA.
- A current approval from a human reviewer other than the author is required.
- Any outstanding change request blocks merging.
- GitHub must report the PR as mergeable.
- This test PR intentionally has no approval; it must remain unmerged.

No production, DNS, database, secrets, or Cloudflare Access changes are included.
