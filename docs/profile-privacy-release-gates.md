# BodyQuest: release gates for explicit profile visibility

`profile-privacy-choice-preview.html` is an offline prototype, not an app route or consent record. The two flags shown by the prototype are hypothetical outputs; nothing is written. Do not copy the prototype into the live app until all gates below pass.

1. Audit and enforce both flags in all ranking, profile-detail, search, social-link, and direct read paths. Revoke anonymous grants and confirm the private defaults and unchanged reads on existing users. The current review could not establish that all paths enforce both flags.
2. On any future confirmed save, update both flags atomically for the authenticated account only; reject other accounts and invalid values. Without a deliberate choice do not save or change existing flags. Show success only after confirmed save. Existing mismatches must not silently expand visibility.
3. Return only the visible public card fields (nickname, level, XP, and optionally avatar with approved access controls). Profile photos must not have a publicly reusable URL that bypasses privacy; verify access and revocation without depending on client logic. Do not expose email, body measurements, private Quest proof, nutrition, or payment data.
4. Test separately as anonymous, owner, and another signed-in member, for both flag values and divergent flags. Verify revocation removes third-party access and ranking entries after an explicit change. Leave current accounts and public defaults unchanged until this evidence is available.
