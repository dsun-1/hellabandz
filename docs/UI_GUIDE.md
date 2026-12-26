# HellaBandz UI guide

Open Tutorial in the header. Choose Guide me through everything for a pointed walkthrough across every tab, Guide this tab for the current screen, or jump to a section. Next and Back move the highlight; Escape closes it. The tour opens explanation panels and unsubmitted example tickets, but never places orders, launches jobs or confirms purchases. Conditional controls are explained when the account state cannot show them.

## Start here: a judge walkthrough

HellaBandz researches rule-based strategies, replays historical markets with pretend money, checks risk before execution, and records evidence that can be independently replayed. It does not submit orders to a broker or exchange.

Open Simulation and expand New simulation. Choose a real hourly stock/ETF snapshot, First 100 steps, and As fast as it can. Experimental budgets let all frozen candidates demonstrate trading; Approved mode funds only candidates that passed research gates.

Press Start simulation once. The app selects a fresh portfolio. Watch its job progress, agent cards and decision feed. Use Coordinator to inspect netting and aggregate execution, then return to Simulation for results.

Open Orders and inspect an order lifecycle. Open Portfolio for cash and holdings, Analytics for performance, and Audit to replay the ledger. Blockchain verification is a separate check of sealed records.

Marketplace is an independent virtual-license exchange. Buying a specification does not activate it in a simulation.

- **Recommended sequence:** Simulation → Coordinator → Orders → Portfolio → Analytics → Audit. Markets and Research explain tournament evidence; Marketplace is a separate demonstration.
- **Repeat a demo:** Start a new portfolio rather than editing a finished experiment. Reusing inspected history is exploratory evidence, not a new untouched test.

## Header, navigation and data freshness

The portfolio selector sets the account observed by Simulation, Portfolio, Orders, Analytics, Coordinator, Audit and Ask. Research-run selection is a separate browsing context and does not redeploy a strategy.

Running means an active paper replay job was found. Idle means none was found. A connected API, websocket or healthy worker alone does not mean a strategy is trading. Dates in charts and trades are historical market time; job timestamps and worker heartbeats are wall-clock time.

Reads refresh on their own schedules and after successful browser actions. Jobs refresh about every 2 seconds, runtime/context every 5 seconds, portfolio/charts about every 10 seconds, and research lists about every minute. Expensive simulation analytics refresh more slowly while running and again when a job ends.

- **Markets / categories / search:** Browse recorded tournament strategies. Search changes Markets filters; it is not a stock quote search. Categories filter strategy families.
- **Portfolio selector / footer ID:** Choose an existing account or enter a valid ID. Selecting an ID does not open or fund an account.
- **Refresh data:** Refetch current resources, including nested panels. Errors display stale data warnings; wait for a successful refresh before treating old numbers as current.
- **Guide:** Toggle inline definitions and beginner notes. Turning it back on restores dismissed notes. Hover or keyboard-focus underlined terms.
- **Tutorial:** Start the interactive walkthrough. Choose all tabs or this tab; highlights point to actual controls, with Next, Back and section jumps. It never submits trades or launches jobs.
- **Ask:** Open a read-only question panel scoped to the selected portfolio.
- **Sign-in:** Shown only when server operator authentication is enabled. Local demo mode can omit it; shared demo marketplace identities are not personal accounts.

## Markets: compare tournament strategies

The featured card and strategy grid describe the selected frozen tournament. Training results describe data used to fit parameters, validation results describe funding evidence, and final evaluation describes a later period excluded from parameter selection.

A strategy's standalone return is different from the whole portfolio return. The featured chart is a portfolio comparison, not the selected strategy's isolated performance. A paper-session overlay appears only for matching isolated research; coordinated accounts use a separate registry.

Allocations on research cards are recorded tournament allocations. Actual coordinated budgets appear in Simulation/Coordinator. Selecting another research run changes the evidence you browse, not the account being traded.

- **Previous / Next strategy:** Change the featured research candidate.
- **Research run:** Choose associated portfolio research or another recorded tournament. An unrelated run does not change holdings.
- **Sort / Dataset filter / Reset:** Sort by recorded score, validation return, drawdown or name. Dataset filters the current run; it does not search all runs. Reset clears search/category/dataset/sort.
- **Parameters & gates / strategy card:** Inspect proposal, parameter choices and pass/fail evidence. Open Research for the complete record.
- **Portfolio summary / sidebar:** Account values remain scoped to the portfolio selector. Research rankings remain scoped to the chosen tournament.
- **How it works:** Navigate through research, testing, execution and integrity checks. It is explanatory navigation, not a four-step launch wizard.

## Simulation: launch and observe a paper replay

New simulation uses the current coordinated registry on hourly stock/ETF data, not the old tournament allocations. Strategies emit desired holdings (intents); the coordinator nets opposing needs and sends at most one aggregate order per symbol to an internal paper order book.

Research-approved budgets enforce recorded funding gates; rejected candidates remain watch-only and residual capital can go to the passive core. Experimental budgets assign paper capital to frozen candidates and core for observation without promoting failed research.

Thinking is recorded commentary, deterministic rule explanation or research rationale, as labeled. The model does not invent a fresh trade at each bar. Most trading decisions are fixed strategy code; proposal provenance shows whether an AI provider or offline fallback was used.

Agent cards describe virtual strategy sleeves. Their P&L includes attributed holdings and fees; the aggregate execution account is reconciled separately. Stop retains holdings and working orders; it does not liquidate. A short run is a partial-period experiment.

- **Agent budgets:** Choose Experimental or Research approved. Read the budget notice before launching; these are different experiments.
- **Market data:** Choose real hourly stock/ETF history or an explicitly labeled synthetic fixture. Crypto is supported only in isolated mode on Run.
- **How much to replay:** Whole period or a 100/300-step preview. Full replays are capped by the API at 10,000 steps and stop at the data boundary.
- **Finish in:** Maximum speed or a roughly four-minute pacing target. A pacing target cannot accelerate a slow backend.
- **Start simulation:** Create one persisted job and a fresh portfolio. Current-policy research runs first if needed. Watch job errors instead of repeatedly launching duplicates.
- **Earlier simulations:** Select a recorded job's account; no new run is created.
- **Progress / Results:** Progress shows processed replay steps. Results distinguish completed from interrupted/stopped jobs and show the covered period and benchmark.
- **Thinking & decisions filters:** Filter by agent or event category; reverse newest/oldest ordering or load more recorded entries.
- **Download full history:** Export recorded metrics, steps, messages, decisions and trades as JSON. This is recorded evidence, not private model chain-of-thought.
- **Stop:** Request a cooperative stop. Wait for the job to acknowledge it; existing inventory remains.

## Research: provenance, parameters and frozen evidence

Research explains the selected tournament's proposals, training search, validation ranking, supervisor allocation and final evaluation. It does not represent the current coordinated registry unless explicitly linked.

Read the dataset content hash, source and chronological split dates before comparing returns. Synthetic prices are fixtures, not real-market evidence. Provider/source labels distinguish model-generated proposals from deterministic fallback.

A finalized manifest is immutable within its run ID. That freezes its evidence; it does not guarantee nobody has inspected the same historical period in other runs. Repeated inspection weakens claims of an untouched test.

- **Research record:** Select associated or explicitly chosen tournament evidence.
- **Canonical manifest:** Download canonical JSON for independent hashing/reproduction.
- **Proposals / fitted strategies:** Expand rationale, allowed family, universe, parameter grid and chosen values. Models choose among supported families; they do not submit arbitrary executable code.
- **Gates / supervisor allocation:** Inspect why a candidate was funded, reduced or unfunded under that policy. Experimental paper funding is a separate choice.
- **Recorded agent channel:** Read persisted messages for this research/account context.
- **Solana research proof:** Verify that a Devnet memo commits this manifest fingerprint. A missing commitment is shown explicitly; an external RPC failure is not a successful verification.

## Run: advanced research and session launcher

Run is the advanced launcher. Launch research creates a tournament; Launch isolated session executes its frozen strategies independently; Launch coordinated session executes the coordinated registry against an internal paper book.

Isolated sessions require compatible frozen research and can use supported crypto fixed-lot datasets. Coordination requires hourly stock/ETF data and cannot use the scripted market-crash overlay. A selected tournament can anchor dataset provenance without determining coordinated budgets.

- **Registered snapshot / quality details:** Inspect symbols, intervals, units, data availability, splits and content hash. An unusable dataset cannot launch.
- **Launch research:** Queue proposal, fitting and evaluation work. Provider/dataset latency varies; use the persisted job status.
- **Compatible research run:** Choose a tournament with the same dataset content hash for the session.
- **Fresh portfolio ID:** Specify a new valid ID or leave blank for an automatic ID; existing accounts are not overwritten.
- **Bounded steps / Speed:** Choose 1–10,000 replay steps and 0–100 steps/second. Zero means maximum speed.
- **Scheduled market crash / fraction:** Isolated mode only: inject a scripted market-input shock at the selected fraction. This differs from stopping a worker process.
- **Launch buttons:** Coordination is disabled for unsupported data or an enabled crash overlay. Use Simulation for explicit experimental coordinated budgets.
- **Persisted jobs / filter:** Inspect queued/running/completed/stopped/failed stages, progress, error and configuration. Open portfolio selects its account.
- **Stop / Clear finished:** Stop requests termination without liquidation. Clear hides finished jobs from this list; it does not delete research, holdings or ledger records.

## Portfolio: accounting and advanced controls

Equity is cash plus marked holdings. Available cash excludes buy-order reservations; reserved cash prevents double-spending. Realized P&L arises from sales; unrealized P&L is holdings value minus basis. Fees and slippage are costs, not additional holdings.

Holdings and reservations use the dataset's displayed quantity units. A coordinated ledger has one execution agent; Simulation/Coordinator show attribution to virtual strategy sleeves. An idle account is marked at the last replayed bar, not today's live market.

Advanced controls change account state. Use fresh demo portfolios for manual experiments. Coordinator budgets are locked against manual edits so the aggregate account and virtual sleeves remain consistent.

- **Equity chart / Holdings / Allocations:** Inspect ledger-derived history, quantities, reserved shares, mark value, basis P&L and account risk budgets.
- **Execution runtime:** Read worker heartbeat, ownership, readiness, pending commands and manager availability. Worker health alone is not session activity.
- **Advanced worker controls:** Crash intentionally stops a supervisor-managed worker; Restart recovers it from durable state. External Docker-managed processes cannot be controlled here.
- **Open selected portfolio:** Set initial virtual capital only before that account opens. This does not add money to an existing account.
- **Set allocation:** Change an isolated agent's risk budget; zero deallocates. Disabled on coordinator-owned accounts.
- **Create portfolio:** Register a fresh empty isolated account. Open/fund it separately; this does not start trading.
- **Kill switch:** Block new buying without selling existing holdings. Sells remain subject to risk checks; switching it off does not force a new trade.

## Orders: risk decisions, fills and replay

An order request is not a trade. APPROVE permits its requested quantity, REDUCE permits less, REJECT blocks it. A fill records simulated execution; orders can be working, partially filled, completed or canceled.

Isolated market orders fill on later applied bars. Coordinated fills use synthetic depth derived from bars, not actual exchange liquidity. A completed session will not generate more bars just because a manual order was submitted.

- **History collection / filters:** Browse orders, fills or events. Narrow by ID, agent, symbol, outcome/status, event type, sequence or time; apply/reset filters.
- **Newer / Older:** Page through the recorded history snapshot. Reload or refresh history to include later events.
- **Order ID / lifecycle:** Inspect original request, durable command, risk outcome, fills, fees and event sequence.
- **Replay event:** Read account state and fingerprints before/after an event. This is read-only reconstruction and never resubmits trades.
- **Cancel working order:** Request cancellation of remaining quantity. Already filled quantity is retained; inspect the recorded cancellation result.
- **Advanced manual ticket:** Isolated accounts only. Choose Buy/Sell, Market/Limit, funded agent, eligible symbol, quantity and an optional representable limit price.
- **Submit / Retry same request:** Submit a paper command; retries reuse its order ID to prevent duplicate execution. Queued means awaiting a worker, not filled.

## Analytics: interpret performance and benchmarks

Agent P&L and exposure come from recorded ledger history or reconciled coordinated sleeves. Exposure measures invested value, not profit. A chart can be empty while data is loading or no samples exist; check error messages before drawing conclusions.

The frozen-period benchmark compares research portfolio evidence with equal-weight buy-and-hold. Coordinated session reports use their own recorded period and attribution. A short run, a full evaluation, real data and synthetic fixtures are different comparisons.

- **Agent P&L / Exposure:** Inspect each agent and aggregate invested value over historical market time.
- **Benchmark:** Read dates, return, Sharpe, drawdown and assumptions. Compare matching periods and capital; unavailable baselines are labeled.
- **Risk decisions / rule breakdown:** Counts of approvals, reductions and rejections, including deterministic rule codes.
- **Command throughput:** Processed commands per ten-second wall-clock bucket. This is application activity, not a broker fill rate or a benchmark guarantee.

## Coordinator: netting, sleeves and synthetic execution

This screen explains the latest recorded coordinated cycle, not a second independent trading account. Inspect the market timestamp and snapshot creation time: polling an old snapshot does not make it live.

Agents propose target weights. Internal opposing needs may transfer attribution without an external paper order; the residual becomes one aggregate order per instrument. Reasons explain accepted, reduced, rejected, deferred or netted intents.

Reference benchmark experiments are saved evaluations across reference datasets, independent of the currently selected portfolio. A portfolio with no coordinated session can still view those reference results.

- **Instrument buttons / decision explanation:** Choose a symbol and inspect current quantity, target, intent outcomes, internal transfers and residual order.
- **Freshness / kill switch / venue:** Read the state captured at that cycle. Order book depth is synthetic paper liquidity, and External fills means fills outside internal netting, not a real exchange.
- **Strategy sleeves / intents / versions:** Inspect virtual capital, holdings, P&L, attribution, candidate version and promotion evidence.
- **Working orders / fills:** Inspect aggregate order status and simulated venue counts.
- **Latency / resources / depth:** Read measured stage percentiles, ledger calls and synthetic bid/ask ladders; these are diagnostics for the recorded session.
- **Reference experiments:** Review saved returns versus passive core and whether the history was repeatedly inspected. These are not selected-account results.

## Audit: ledger reconstruction and blockchain seals

Verify full ledger rebuilds the selected portfolio from recorded events, validates its hash chain and compares the reconstructed state digest with the stored projection. Both chain integrity and projection match must pass.

The blockchain seal covers multiple database record sets across the demo. It is separate from the selected-portfolio replay. A Devnet memo commits a digest, not all raw trades; records remain in the database and downloadable receipt.

A valid seal establishes that covered records match their committed fingerprint. It does not prove trading profitability, source-data truth, authorization of every action, or production blockchain security. Later changes remain unsealed until the next finalized seal.

- **Verify full ledger / digests:** Recompute account state and show chain_ok, match, event count and fingerprints.
- **Recent stream / full event history:** Inspect recent websocket events or paginate all durable events. Open event replay for before/after state.
- **Verify blockchain & records:** Read the latest finalized trusted-wallet commitment and compare the covered records. Results describe the verification snapshot.
- **Request new seal:** Ask the auditor to batch current changes into a Devnet memo. Requires signer configuration, running auditor, available RPC and test SOL; requesting is not finalization.
- **Explorer / receipt / coverage:** View the Devnet transaction and receipt, trusted public wallet, covered tables and record counts. Keep private signer keys out of the browser.

## Marketplace: buy, compare and resell virtual licenses

The virtual-credit wallet is independent of trading cash. A transferable demo license records ownership of a frozen strategy specification. It does not execute, fund, deploy or confer exclusive intellectual-property rights.

Demo identities are shared selectable accounts, not protected personal wallets. Switching identity changes whose inventory and trades you inspect. This is a local exchange demonstration, not a production payment or licensing service.

Repeated runs can contain the same strategy family. Run IDs, version IDs, dataset and evaluation period identify the actual evidence. Compare matching data/periods; license asks are seller prices, not strategy investment returns.

- **Discover / research run / search / sort / period:** Filter evaluated versions, choose training/validation/test metrics, and sort by performance or ask. Missing metrics are unavailable rather than zero.
- **Compare checkbox:** Compare up to four versions with returns, Sharpe, MDD, fills, costs and data provenance. Mixed periods/datasets display a warning.
- **Buy / seller offer / quantity / confirm:** Choose another identity's listing and an affordable quantity. Confirmation transfers virtual credits and licenses atomically; duplicate request IDs cannot charge twice.
- **My licenses / List for resale:** Choose owned inventory, quantity and an asking price. Listed licenses enter escrow and leave available holdings.
- **Cancel listing:** Release unsold escrow inventory. Filled purchases remain in trade history.
- **Trade history:** Inspect buyer/seller, counterparty, quantity, total and timestamp for this identity.
- **Publish latest research:** Register recorded tournaments in the catalog. This does not run research or start paper execution.
- **Version details:** Inspect frozen specification, parameters, provenance and failed gates before buying.

## Ask: a read-only explanation of recorded state

Ask uses the selected portfolio's recorded accounting and risk context. Model phrasing can be assisted by the configured provider or fall back to a deterministic answer; it cannot place, cancel or change trades.

Treat broad questions cautiously. Inspect the underlying Research, Orders or Analytics evidence rather than relying on prose alone. A provider timeout is displayed and can be retried.

- **Question / suggestions:** Enter up to 500 characters or use a suggested rejection, exposure or agent-performance question.
- **Ask / Retry:** Submit a read-only request. Retry does not submit any financial command; the response shows its mode and account scope.

## Metrics and risk vocabulary

Net return is ending value divided by the relevant opening capital minus one. Maximum drawdown is the largest decline from a prior equity peak. Sharpe expresses return relative to variability under the recorded annualization convention; sample size, costs and data frequency matter.

Fees are explicit simulated charges. Slippage is execution-price impact relative to the reference price; avoid subtracting it twice from returns already measured using actual simulated fill prices. Turnover measures trading volume relative to capital.

Risk reasons include maximum order size, allocation budget, gross exposure, available cash, owned quantity, valid prices/quantities, signal freshness, duplicate-ID conflicts and kill switch. Read recorded thresholds rather than assuming every policy has the same constants.

- **APPROVE / REDUCE / REJECT:** Permission decisions, not fill confirmations. REDUCE can still lead to a partial fill or an unfilled working order.
- **Core / sleeve / intent:** Core is a passive allocation; sleeve is virtual strategy attribution; intent is a desired position before coordinated netting.
- **Digest / hash chain / seal:** Digest fingerprints state; chain links ledger records; seal commits covered-record digests to Devnet.
- **Frozen / experimental / synthetic:** Frozen locks a recorded specification. Experimental explicitly explores a budget/policy. Synthetic identifies generated data or liquidity, not actual exchange observations.
