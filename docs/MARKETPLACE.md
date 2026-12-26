# Strategy marketplace

Open **Marketplace** at http://localhost:3000/?view=marketplace. This is a local
strategy-license exchange using virtual credits, separate from simulated trading cash.
Switch between `demo-buyer` and `demo-seller` to demonstrate a trade between users.
These identities are shared labels behind operator sign-in, not separately authorized customer accounts.

## Buy, compare and resell

Each demo identity receives 10,000 credits once. API startup and **Publish latest
research** import frozen tournament strategies, each with 100 transferable demo
licenses initially offered by `research-desk` at 100 credits each. Refreshing or
restarting never replenishes inventory or credits. The price and supply are demo
conventions, not valuations or proof of ownership of third-party intellectual property.

1. Compare up to four strategies using training, validation or held-out test
   returns, Sharpe, maximum drawdown, fills, fees and slippage. Dataset, period,
   failed gates and unavailable metrics remain visible. Mixed datasets/periods
   show a comparability notice. Reported Sharpe uses the existing backtest engine's
   fixed `sqrt(252 * 7)` hourly regular-session annualization, including for crypto;
   it is not an interval-adaptive annualization.
2. Choose a seller, quantity and confirm a license purchase. Credits debit the buyer
   and credit the seller; the licenses enter the buyer's available holdings.
3. Under **My licenses**, set a quantity and price to publish a resale offer.
   Inventory moves into escrow. A different identity can purchase that offer.
   Canceling returns the unsold licenses. **Trade history** records both sides.

The purchased object is access to a frozen specification inside this demo, not a
share of a strategy's profits or a stock trade. Specifications are also
readable to the signed-in operator. No payment gateway, enforceable IP
license, live brokerage connection, exclusivity or production access control exists.

## Transaction contract

All quantities and balances persist in Postgres. Credit amounts use integer
millionths; asks accept positive prices with at most two decimal places. Row locks
serialize inventory changes and lock accounts in stable order. A transaction commits
the receipt, debit, credit and license transfer together or rolls all of them back.
Purchase and listing request IDs are idempotent: identical retries return the
original result, while conflicting bodies receive 409. Cancellation is repeatable.
The UI retains a request ID for retries of the same form after a network failure.

The conservation checks are `sum(balance) = sum(credit_grant)` and, per asset,
`sum(available holdings) + sum(remaining listings) = supply`. These tables do not
modify the execution ledger, positions, allocations or cash. The marketplace has
its own trade receipts, without the execution ledger's hash-chain recovery contract.

Endpoints under `/v1/marketplace`: GET catalog; POST `/sync`; GET `/wallet` with
`account_id`; POST `/buy`; POST `/listings`; POST `/listings/{id}/cancel`.
See http://localhost:8000/docs for validated request schemas.
