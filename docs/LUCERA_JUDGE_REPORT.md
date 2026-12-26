# HellaBandz: Lucera submission evidence and judge answers

Prepared October 11, 2026. This report answers the seven minimum requirements, the five-part performance template, all five rubric categories, and the judge review flow.

## Opening explanation

HellaBandz is a reproducible backtesting and paper-trading system for evaluating agent-proposed strategies. Research agents suggest bounded strategies; deterministic code controls allocation, execution, risk, accounting and replay. The terminal exposes research, simulated trades, portfolio history and audit evidence.

Our infrastructure claim is that an agent's proposal cannot bypass the execution rules, duplicate a financial effect through retries, or silently corrupt the books. Our performance objective is to finish useful backtests quickly under a disclosed compute budget while preserving those properties. Strategy profitability is a separate question.

## 1. Minimum track requirements

| Requirement | Project answer | Evidence or remaining gate |
|---|---|---|
| 1. Trading or market-infrastructure use case | Reproducible strategy evaluation, pre-trade risk controls, coordinated simulated execution, reconciled accounting and recovery. | `hellabandz/backtester/`, `hellabandz/trading/`, `hellabandz/ledger/`; [architecture](ARCHITECTURE.md). |
| 2. Working end-to-end implementation | Terminal or research/session client -> HTTP API -> durable Postgres command log -> execution worker -> committed ledger/projections -> API results and terminal. The API accepts requests; a separate worker owns financial state. | Real-API concurrency and managed-runtime integration tests; [demo](JUDGE_DEMO.md). This is a systems submission; the upstream-library requirements do not apply. |
| 3. Correctness property and repeatable evidence | Retrying the same command causes no second economic effect. Cash and reservations remain valid, positions remain long-only, and replay reproduces the ledger. | [Invariant catalogue](INVARIANTS.md), property tests, concurrency tests and crash/recovery tests. See validation scope below. |
| 4. Reproducible quantitative evidence | Fresh replay runtime, cycles/second, cycle p50/p95/p99 and process peak RSS under a two-vCPU/1-GiB container cap. | Performance report below; [raw summary](../artifacts/lucera-report-20261011/backtest/summary.json). |
| 5. HackRU Devpost submission with repository | The repository identifies `https://github.com/AryanSingh103/HellaBandz` as its source URL. | **Publication, required Devpost fields and judge repository access have not been verified by this report.** Do not describe submission as complete until those checks are done. |
| 6. Setup, architecture, tests and performance instructions | README and runbooks provide setup, workflow, invariant and measurement instructions. This report adds fresh bounded backtesting evidence. | [README](../README.md), [architecture](ARCHITECTURE.md), [invariants](INVARIANTS.md), reproduction below. |
| 7. External-component disclosure | Custom application code is separated from its dependencies, model services and datasets. | Disclosure below and README's built/used table. Hackathon authorship is the team's disclosure, not independently established by these benchmark runs. |

## 2. Performance report: fresh bounded backtesting measurement

### 2.1 Environment

- Measurement began October 11, 2026 at 13:06 EDT (17:06 UTC).
- Host: Intel Core i9-13900H, **20 logical processors**, approximately 15.63 GiB physical RAM; Windows 11 Home, version 10.0.26200. Logical processor count is not physical core count.
- Docker Desktop server 29.1.2, Linux x86-64, WSL2 kernel `6.6.87.2-microsoft-standard-WSL2`. Docker's VM exposed 20 logical CPUs and approximately 7.57 GiB RAM.
- Benchmark container: **two-vCPU CPU-time quota and 1 GiB memory cap**. Recorded cgroup values: `cpu.max = 200000 100000`, `memory.max = 1073741824`. This is a container allowance, not a claim of two dedicated physical cores or a two-core cap on the entire Docker VM.
- CPython 3.12.13; NumPy 2.5.3; PyArrow 26.0.0; Pydantic 2.14.0.
- Frozen runtime/configuration/benchmark source SHA-256: `9d5a499229ea00797844329716d14e6b05ee8a53056d3dc3418b2be9cbbc69c1`.
- Git revision at freeze: `2982ad28626988bc56baf059ed0b4339144e9ea2`, **with uncommitted changes**. The revision alone does not identify the measured source; use the source hash and archived snapshot.
- Base dependency image used: `quantswarm-worker:latest`, image ID `sha256:fd31042680dd734e282a87ee89c645ab323ff200f046c70be6bd05d8a7d7f1e2`. Frozen source was mounted over `/src`; the image's application copy was not the measured source.
- Normal existing local services remained running. CPU pinning and host exclusivity were not imposed. These results characterize this shared host, not dedicated hardware.

[Host metadata](../artifacts/lucera-report-20261011/host-environment.json), [file hashes](../artifacts/lucera-report-20261011/source-files-sha256.json), and [frozen source archive](../artifacts/lucera-report-20261011/source-snapshot.zip) identify the inspected measurement candidate. Later workspace edits require a new measurement before claiming these results for that code.

### 2.2 Workload

- Dataset: committed `synthetic-1h-seed42`, 34,195 hourly OHLCV rows; five instruments: AAPL, MSFT, NVDA, QQQ, SPY.
- Content SHA-256: `40ea8d6c017964faaa2147d0bb39d908f912c3a1c54ef48b1f117d3a32d4e68c`.
- Measured range: the fixture's complete held-out split, **1,368 timestamp groups/cycles and 6,840 bar events per mode**. One cycle advances all five instruments; cycles/second is not orders/second.
- Three fixed deterministic strategies: trend (20/100 moving-average windows), mean reversion (30-bar lookback, entry z-score 1.5), and defensive (50-bar volatility and 200-bar trend windows, target volatility 0.12).
- Starting virtual capital: $10,000; three $3,000 strategy sleeves under the existing risk budget.
- Compare two execution modes: next-bar historical simulation and an internal paper central limit order book (CLOB) with synthetic liquidity derived from bars.
- Each mode generated **652 order submissions**. Historical simulation recorded 651 fills; paper CLOB recorded 652 fills.
- One deterministic runtime/client thread; no HTTP concurrency in this workload. Duplicate-request percentages from the older API benchmark do not apply here.
- **One excluded warm-up pass, then three measured passes**, with a fresh child Python process for every pass. Each pass runs historical simulation followed by paper CLOB.
- Three measured replay durations: historical **4.821-5.408 s**; paper CLOB **13.230-13.833 s**. Each complete measured child process, including both modes and setup, took **22.210-22.599 s**.

### 2.3 Metrics and results

Entries are medians across the three measured passes, including the median of each pass's latency percentile. Percentiles are not pooled across passes.

| Metric | Historical bar simulation | Paper order-book simulation |
|---|---:|---:|
| Replay wall time | **4.971 s** | **13.621 s** |
| Replay throughput | **275.2 cycles/s** | **100.4 cycles/s** |
| Core cycle p50 | 2.914 ms | 8.240 ms |
| Core cycle p95 | 5.248 ms | 15.633 ms |
| Core cycle p99 | 9.839 ms | 21.966 ms |
| Largest cycle observed across measured passes | 66.498 ms | 174.953 ms |
| Replay CPU time | 4.907 s | 13.570 s |
| Process high-water RSS, median | 197.3 MiB | 293.8 MiB |
| Process high-water RSS, largest measured | 201.1 MiB | 302.4 MiB |
| Order submissions / fills | 652 / 651 | 652 / 652 |
| Reconciliation breaks / ledger rejections | 0 / 0 | 0 / 0 |
| Same final ledger digest across warm-up and all measured passes | Yes | Yes |

**Why these metrics matter.** Replay wall time measures how quickly a fixed strategy evaluation finishes after setup. Throughput supports comparison when dataset size changes. The latency percentiles show variability inside the processing loop; p99 means 99% of timed core cycles completed within that duration. Peak RSS measures process memory demand against the configured resource budget.

**Measurement boundaries.** Replay timing wraps `CoordinatedRuntime.run`, including event grouping, stepping and final result construction. Data loading and strategy-history warm-up happen before that timer. The core-cycle timer covers market-data processing through reconciliation; later per-cycle reporting and final result construction are covered by replay wall time, not by the cycle percentile timer. Peak RSS is the process lifetime high-water mark: the paper measurement follows historical simulation in the same child process and is not independent per-mode memory attribution. The memory cap covers the whole container; RSS is a different measurement from total cgroup memory.

There are no model calls or downloads in this workload. It also excludes container startup, HTTP/database durability, terminal rendering and Solana signing. The roughly 22.6-second child-process time covers both modes and their setup, but it is **not** the application's complete research-to-results latency. Matching repeated digests is reproducibility evidence; independent replay correctness is exercised by the tests rather than inferred from speed.

### 2.4 Exact procedure

From the repository root in PowerShell, Docker Desktop running:

```powershell
make setup
docker build -t hellabandz-lucera-bench .

$luceraSource = (Resolve-Path .).Path
$luceraResults = Join-Path $luceraSource 'artifacts/lucera-rerun'
New-Item -ItemType Directory -Force -Path $luceraResults | Out-Null

docker run --rm --network none --cpus=2 --memory=1g `
  --mount "type=bind,source=$luceraSource,target=/src,readonly" `
  --mount "type=bind,source=$luceraResults,target=/out" `
  --workdir /src --env PYTHONPATH=/src --env PYTHONDONTWRITEBYTECODE=1 `
  --entrypoint python hellabandz-lucera-bench `
  benchmarks/lucera_backtest_report.py --output /out --warmups 1 --repetitions 3
```

This runs offline without changing the API, worker or demo database. To repeat the measured source rather than whatever is currently in the working tree, extract `artifacts/lucera-report-20261011/source-snapshot.zip` into a separate directory and point `$luceraSource` at that directory. Build the image from that extracted source. The wrapper rejects source changes during measurement, rejects differing repeated digests, and retains raw results for each pass. Every performance comparison should disclose machine/runtime differences.

Standard application and test commands remain:

```powershell
make up
make tournament
make session
make prove-docker
```

`make tournament` and `make session` are the documented legacy tournament/session path. The current adaptive coordinated simulation is launched through the terminal's Simulation controls. Keep their results labeled by workflow and dataset.

The older exhaustive durable-order/recovery procedure is `make bench`; optional real-data ingestion is `uv run python scripts/ingest_binance.py`. **That suite stops the normal worker during portions of its run.** Use a separate benchmark stack/database and plan the interruption before running it during a presentation. It was not rerun for this report.

### 2.5 Interpretation, tradeoffs and next limit

1. **Backtesting speed:** the full measured synthetic held-out replay finishes in about 5.0 seconds with bar fills and 13.6 seconds with the paper order book. This is the appropriate headline for strategy iteration under the stated budget. The older microsecond risk-check result measures a much narrower operation.
2. **Observed expensive stages:** historical simulation's largest median timed stage is strategy-intent generation (about 1.081 ms). In paper CLOB mode, market-data processing is largest (about 5.402 ms); that stage includes ledger marks and the synthetic liquidity provider's cancel/requote work. These stage measurements identify expensive regions, but do not isolate a specific function, disk operation or hardware saturation point.
3. **CPU and scaling:** CPU time is close to replay wall time, consistent with substantial CPU work in the single-threaded replay. A two-vCPU quota does not make this loop parallel, and no speedup-versus-core-count experiment was performed. Test independent backtests in separate workers before claiming linear scaling. Shared-host scheduling contributes uncertainty to tails.
4. **Correctness cost:** accounting, reservations, invariants, hashing, attribution and reconciliation deliberately consume time. The paper book adds matching and synthetic liquidity processing. Removing checks merely to improve the headline would weaken the infrastructure claim.
5. **Next engineering limits:** profile strategy-history computation and quote churn; investigate indexing open orders, incremental marks and bounded reporting/history retention. For durable execution, one writer limits a portfolio; independent portfolios can be assigned separate workers while preserving per-portfolio ordering. Database writes, full-state scans, growing retry/event history and checkpoint size need separate measurement.
6. **Scope:** one fixture, five symbols and three passes do not establish scaling with symbol count, long-duration stability, external venue latency or production capacity. Faster replay does not establish profitable strategies.

The earlier **37,916 Binance bars/s**, **1.8-microsecond risk-check p50**, and **482 order requests/s** remain historical results in [PERFORMANCE.md](PERFORMANCE.md). They cover different code and workloads. They are not interchangeable with the current coordinated benchmark and are not used as current-build claims here.

## 3. Correctness validation and demonstrated boundaries

**Current validation gap:** the first selected run stopped during collection because `tests/unit/test_llm_providers.py` imports the deleted `hellabandz.agents.reviews` module. The collection error is preserved in [the error log](../artifacts/lucera-report-20261011/validation-collection-error.log) and [JUnit error record](../artifacts/lucera-report-20261011/validation-collection-error.xml). A second run excludes that entire provider-test file; its progress reached 77% when this report was finalized, but no final result was verified. Consequently, this report claims neither a clean full-suite pass nor a completed selected-suite pass. The successful fresh benchmark results above are separate completed evidence.

The requested selected suite covers unit and property tests, real-API concurrency tests, managed-runtime tests, and the recovery directory; the second attempt explicitly excludes `tests/unit/test_llm_providers.py`. Its Docker container is separate from the measured replay container and uses **two vCPUs / 2 GiB**. Database fixtures create uniquely named disposable databases and remove them after use; the existing judge portfolio is not the test target. The database server itself retains its existing separate resource limits, so the validation container's quota is not a total-stack benchmark cap. Reproduction of the selected validation is in [run-validation.sh](../artifacts/lucera-report-20261011/run-validation.sh); retain its exclusion when describing its scope.

| Property | Mechanism and repeatable test evidence |
|---|---|
| Exactly-once economic effect for retries | Unique command IDs and stored original decisions; 100 concurrent identical HTTP retries must produce one effect. Changed payload with reused ID is a conflict. |
| Cash and position safety | Integer quote units and execution lots, reservations and deterministic sizing; oversized concurrent orders and price gaps cannot overdraw cash or short positions. |
| Accounting reconciliation | Cash, basis, realized P&L and fees obey the accounting identity; property tests check invariants after every randomized command. Sleeve totals reconcile with the execution ledger. |
| Deterministic replay | Recorded inputs, stable iteration order and a pure ledger state machine; independent replay must match state digests. |
| Causality | Strategies are tested under history truncation and future-data perturbation; poisoned data after a split cannot alter earlier backtest results. |
| Failure recovery | Events, command completion and projections commit atomically. Tests force termination before/after commit and repeatedly under load, then verify recovery and idempotency. |
| Ordering and invalid input | Equal-timestamp events have a documented symbol order; duplicate/out-of-order bars have no second effect. Schema errors fail explicitly. Concurrent HTTP arrival is recorded; no stronger exchange-style fairness is promised. |
| Matching mechanics | Unit tests cover price-time priority, maker price, partial fills, IOC cancellation, ownership and self-trade prevention in the internal paper book. |

Property tests include up to 150 generated commands per program, unallocated agents, invalid quantities, retries, cancels, kill-switch changes, zero-volume bars and large price moves. Tests are evidence over their covered cases, not a mathematical proof of every possible input or failure.

Checkpoint startup verifies a saved summary and its suffix; the saved prefix remains trusted at startup. Full-history verification is required to check historical payloads. Local SHA-256 chains detect corruption but do not prevent an administrator from rewriting all hashes. Periodic external Devnet seals provide an additional boundary for already sealed records; newer activity remains provisional. Operator authentication is conditional on `QS_AUTH_REQUIRED=1`, and is off by default in the local demo.

This report does not newly verify the full audit integration suite, browser flows, Devpost publication or the current durable throughput/recovery timing. Prior results remain version-specific in [VERIFICATION.md](VERIFICATION.md) and the October 11 simulation/UI artifacts.

## 4. Answers to every judging category

### Correctness and reliability: 30%

**What must always hold?** Duplicate requests have no second economic effect, reservations cannot exceed cash, positions cannot become negative, accounting reconciles, and recorded inputs replay deterministically. Backtest decisions cannot depend on future data.

**How are realistic edge cases covered?** Tests attack concurrent retries and oversized orders, wrong-owner cancellation, malformed input, stale/future signals, out-of-order bars, partial fills, zero liquidity, kill switches and forced process death. Unit tests cover the pure mechanics; real API/database tests exercise communication, transactions and recovery.

**What is demonstrated versus assumed?** The recorded test and benchmark scope is explicit. Simulated fills and synthetic depth are modeling assumptions. Tests do not establish every failure mode, profitable strategies, real-exchange fairness, or production security. Checkpoint-prefix trust, provisional audit records and optional operator authentication are disclosed.

### System design and simplicity: 25%

**How is the architecture explained?** Clients propose commands; the API validates and persists them; one execution worker per portfolio applies deterministic rules and commits the result atomically; the terminal reads results. The backtester uses the same ledger transition functions.

**Why separate components?** The API serves concurrent clients while the worker serializes financial mutations and can recover independently. Postgres supplies one durable command/event store so completion and financial state share a transaction. Research stays outside the authoritative execution boundary. An isolated periodic signer protects the audit key and keeps signing out of the replay loop.

**Why these models and technologies?** Typed JSON contracts make HTTP inputs explicit; integer money and lots avoid inconsistent floating-point accounting; frozen Parquet snapshots support reproducibility; Python enables a small shared core; Postgres/TimescaleDB supplies transactional persistence and time-series queries. There is no additional Kafka/Redis boundary to coordinate for the core queue.

**Is the scope sensible?** The system's core can be explained through one proposal-to-ledger path. Marketplace and external seals are supplementary features, not prerequisites for proving deterministic execution. It is a systems project, so public-library compatibility/upstream readiness is not its category.

**How would it scale?** Run independent research/backtests or portfolios on separate workers first. Profile remaining scans and storage overhead before adding complexity inside a single portfolio. No linear scaling or unlimited-capacity claim has been measured.

### Performance and scalability evidence: 20%

**Are the metrics relevant?** Yes: backtest runtime and cycles/second directly measure strategy-evaluation iteration speed; p50/p95/p99 expose variability; RSS shows resource demand. Durable request latency is a separate metric for a different workflow.

**Are limits, workloads and procedures disclosed?** The five-part report above identifies the source, dataset, CPU/memory caps, runtime, three measured repetitions after warm-up, timer boundaries, raw outputs and exact commands. It also records the shared host and excludes external research/download time explicitly.

**Do we understand the tradeoffs?** Synthetic paper liquidity and reconciliation cost more than bar fills. Single-writer sequencing makes correctness easier but limits one portfolio's throughput. Replay is single-threaded; additional CPU budget alone does not parallelize it. Fine-grained profiling, multi-dataset tests and core-count/symbol-count sweeps are next steps, not completed evidence.

### Completeness and demonstration: 15%

**Does the workflow run across components?** The documented application path connects terminal/client, API, Postgres, manager and execution worker. Selected integration tests exercise actual API and worker processes with a real database, rather than replacing that boundary with mocks. The performance workload deliberately isolates the local replay engine and is not offered as proof of network performance.

**Can a judge reproduce it?** README setup plus the commands above run the offline fixture, tests and benchmark. Use the demo sequence below to show requests, decisions, committed state and verification. Existing browser/demo evidence is recorded separately; a fresh browser walkthrough was not part of this report's validation.

**What remains incomplete?** Devpost publication and judge repository access need verification. A complete fresh durable-path benchmark and full browser/audit integration validation remain separate from this selected run. The report does not call the overall submission complete.

### Trading relevance and domain understanding: 10%

**What real infrastructure problem is addressed?** Turning untrusted strategy proposals into bounded, auditable simulated financial effects; evaluating those strategies reproducibly; and preserving books through retries, concurrency and failures.

**Are the assumptions consistent?** The supported equity workflow is long-only, uses virtual funds and explicit risk limits, applies fees and execution assumptions, separates training/validation/evaluation, and preserves data/source identity. Bar fills and synthetic CLOB fills are labeled by model; synthetic depth is not observed exchange liquidity.

**What constraints matter?** Signal freshness, cash reservation, partial fills, volume participation, price-time priority inside the paper book, shared portfolio exposure, transaction durability, checkpoint trust, data leakage and transaction costs. Corporate actions rely on adjusted input; synthetic holidays/DST and realistic exchange queue position are out of scope.

**What foundation does it provide?** A testable deterministic ledger, replaceable data/execution interfaces, recorded provenance and real process communication. Production exchange connectivity, real funds, regulatory controls and an execution-quality guarantee are outside the demonstrated product. Historical returns are not evidence of future profitability.

## 5. Judge review flow and speaking answers

1. **Eligibility:** show the seven-requirement table and disclose the outstanding Devpost/access gates.
2. **Demo:** open Research and show a frozen dataset/run identity; show Portfolio orders, fills and risk decisions; show the Simulation workflow; then show ledger verification in Audit. Explain the terminal/client -> API -> durable queue -> execution worker -> committed result path. Optional blockchain verification requires Devnet/RPC availability.
3. **Correctness:** say, "Our central invariant is that a retried command never changes money twice. Our real-API test sends the same order 100 times concurrently and checks that only one economic effect exists. Separate tests attack cash safety, causality and crash recovery."
4. **Performance:** say, "On our frozen source, using a two-vCPU and 1-GiB container cap, the 1,368-cycle synthetic backtest took about 5.0 seconds with bar fills and 13.6 seconds with the paper order book. Those are medians of three passes after one warm-up. We publish p50/p95/p99, source/data hashes and exact commands. AI research and database round trips are separate."
5. **Design:** say, "One worker owns each portfolio so financial changes have a clear order and commit atomically. We would scale independent portfolios and backtests across workers, then profile strategy computation, synthetic quote updates and state/storage costs."
6. **Scoring:** judges independently assign 1-5 in correctness, design, performance, completeness and relevance. Weighted score out of five is `0.30*C + 0.25*D + 0.20*P + 0.15*E + 0.10*T`; multiply by 20 for a score out of 100. This report supplies evidence rather than inventing judge scores. A 5 requires exceptional demonstrated evidence; 4 is strong with minor gaps; 3 has meaningful evidence but notable limitations; 2 is partial; 1 is mostly conceptual or unsupported. Tie-breaking prioritizes end-to-end completeness, correctness evidence, then technical communication over visual polish.

## 6. External components and team-built work

**Team implementation, as disclosed in the repository:** typed domain contracts, deterministic ledger/risk/fill logic, event chaining and replay, execution worker and database schema, API and managed jobs, backtester and strategy interfaces, coordinated intent allocation, paper order book, synthetic-data generator, snapshot/manifests, research orchestration, terminal, virtual-license marketplace, audit integration, tests and benchmark/report scripts. The exact during-hackathon authorship boundary should be confirmed by the team before publication.

**External software:** Python; PostgreSQL 16 and TimescaleDB 2.17; FastAPI/Uvicorn/Pydantic; psycopg and its pool; NumPy/PyArrow; httpx/aiohttp; OpenAI Python SDK for optional provider calls; solders and Solana JSON-RPC/SPL Memo; Next.js/React; pytest/Hypothesis; Docker and uv. Versions and resolved dependencies are in `pyproject.toml`, `uv.lock`, `apps/web/package.json` and the web lockfile. The fresh runtime versions are listed above.

**External services and data:** optional Gemini/OpenAI model services; Alpaca equity bars; Binance public historical archives; optional Solana **Devnet** record commitments. The default benchmark uses the team's committed generated fixture and fixed strategies, with no external calls. Recorded research proposals support offline demonstrations. Raw licensed data, API credentials and private signing keys are not benchmark/report outputs. See [data sources](DATA_SOURCES.md), [integrations](INTEGRATIONS.md) and README's component disclosure.

The marketplace uses virtual credits and demo licenses. Its transfers are separate from trading cash; there are no real payments or live brokerage orders in the demonstrated workflow.
