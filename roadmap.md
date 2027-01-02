# Roadmap
- [x] Preserve live Paystack credentials and securely collect the separate test secret.
- [x] Default new checkouts to Test Mode using PAYSTACK_MODE; verify existing references in their original mode.
- [x] Prevent test payments from changing real balances, referrals or subscriptions across all settlement paths.
- [x] Show the active payment mode in Wallet and verify mode switching safeguards.

Verification: 43 tests passed; all four payment functions deployed. Signed-in Wallet shows Test Mode on desktop and mobile; the configured test credential successfully initialized a hosted test checkout. No payment was completed and no live-key switch was performed; end-to-end payment settlement and external webhook delivery remain unverified.
