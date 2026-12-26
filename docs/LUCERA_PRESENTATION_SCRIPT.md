# HellaBandz: Lucera presentation script

HellaBandz is a backtesting and paper-trading platform for evaluating AI-proposed strategies. The trading-infrastructure problem we address is how to turn an agent's proposal into a reproducible, risk-controlled financial decision, with accounting that survives retries and crashes.

The system has a working path across separate components. A research or trading client sends a request to our FastAPI service. The API validates it and writes a durable command to Postgres. A separate execution worker applies deterministic risk rules and commits ledger events, balances and the response atomically. The terminal reads those results and shows research, simulated orders, portfolio history and audit information.

Those boundaries have specific purposes. Research can be nondeterministic, but it cannot override execution rules. The API handles concurrent requests, while one worker owns each portfolio's financial state. Using Postgres for both the queue and ledger lets command completion and financial changes share one transaction. The backtester reuses the same core ledger logic.

Our central correctness invariant is that retrying a command cannot change money twice. We also require valid cash reservations, nonnegative long-only positions, reconciled accounting and deterministic replay. For backtesting, strategies must not see future data.

The repository tests those properties with randomized command sequences, concurrent HTTP retries, oversized orders, invalid and stale inputs, partial fills, out-of-order bars and forced crashes before and after transaction commit. Causality tests truncate history and alter future prices to check that earlier decisions stay unchanged. These are repeatable tests over covered cases, not a guarantee of every possible failure.

For performance, our main goal is fast, trustworthy backtesting so researchers can evaluate strategies quickly. We ran a fresh measurement on a frozen source snapshot in a Docker container capped at two vCPUs and one GiB of memory. The host was an Intel i9-13900H Windows machine running Linux containers through WSL2, with Python 3.12.13. The CPU limit is a time quota equivalent to two CPUs, not two dedicated physical cores.

The workload used our committed synthetic hourly dataset, five instruments and three fixed strategies. Each mode processed the complete held-out period: 1,368 cycles, or 6,840 instrument bars, and generated 652 order submissions. We excluded one warm-up pass and measured three fresh-process passes.

The bar-based backtest finished in a median 4.97 seconds, processing about 275 cycles per second. Its core-cycle latency was 2.91 milliseconds at the median, 5.25 milliseconds at p95 and 9.84 milliseconds at p99.

The paper order-book simulation finished in a median 13.62 seconds, processing about 100 cycles per second. Its core-cycle latency was 8.24 milliseconds at the median, 15.63 milliseconds at p95 and 21.97 milliseconds at p99. Here, p99 means 99 percent of timed cycles completed within that time. Median process peak memory was approximately 197 MiB for the historical phase and 294 MiB by the paper phase; the paper figure includes the process's earlier historical phase.

All four passes, including warm-up, ended with the same ledger digest within each execution mode, with zero reconciliation breaks. We publish raw results, source and dataset hashes, the warm-up policy and exact commands. Data loading, strategy warm-up, AI research, downloads and API/database round trips are outside the replay timer, so these numbers describe replay performance rather than the complete user wait.

The paper simulation does more work. Its most expensive timed region is market-data processing, including ledger updates and canceling and replacing synthetic liquidity quotes. In the historical mode, strategy-intent generation is the largest median timed stage. We would profile those regions before optimizing. The replay loop is single-threaded, so assigning more CPUs alone does not guarantee a speedup. Our first scaling step would be independent backtests and portfolios on separate workers, while preserving each portfolio's ordering.

For the demo, we show a frozen research run, simulated orders and risk decisions, portfolio results, and ledger verification. Setup, test instructions, architecture and performance reproduction are in the repository. This is a systems submission, so the library-contribution requirements do not apply.

We built the application logic, ledger, risk controls, orchestration, paper venue, terminal, tests and benchmark tooling, as disclosed in the repository. External components include Python, FastAPI, PostgreSQL and TimescaleDB, NumPy, PyArrow, Next.js and React. Optional integrations include model providers, Alpaca and Binance historical data, and Solana Devnet audit commitments. The measured benchmark runs offline on generated data.

Our limits are explicit: all execution uses virtual funds; paper-book depth is synthetic; the tested universe is small; and historical results do not prove future profitability. We also have a current test-collection issue from a stale import of a removed review module, so we are not claiming a clean full-suite pass. Devpost publication and judge repository access still need confirmation.

The contribution is a working, measurable foundation for reproducible strategy evaluation and reliable simulated trading: clear component boundaries, repeatable correctness evidence, and backtesting performance reported under known resource limits.

Full supporting report: [LUCERA_JUDGE_REPORT.md](LUCERA_JUDGE_REPORT.md).
