# HellaBandz

HellaBandz is a HackRU Fall 2026 team project for the Lucera Trading Systems Challenge. It gives strategy agents a simulated market to research and trade against, with a separate execution worker enforcing the portfolio's rules. [Original team repository](https://github.com/AryanSingh103/HellaBandz)

## My contributions

- **Execution and replay.** Worked on the single-writer execution worker, its Postgres schema, and incremental ledger accounting for positions and exposure.
- **Verification.** Added and refined tests for replay, checkpoints, crash recovery, and ledger invariants. Built benchmark and report tooling to measure execution and recovery.
- **Terminal and marketplace.** Worked on the Next.js terminal and the strategy marketplace, including their API integration and an interactive walkthrough of the trading UI.
- **Strategy evaluation.** Worked on the workflow for tuning proposals on historical segments, validating them on held-out data, and comparing the result with a passive baseline.

The broader research, trading, and demo platform was built by the HackRU team. All orders and funds in this project are simulated.

## Run locally

Use Python 3.12, Node.js 20 or newer, Docker Compose, GNU Make, and [uv](https://docs.astral.sh/uv/).

```bash
uv sync --locked
uv run make setup
uv run make up
uv run make tournament
uv run make session
```

Open the terminal at [localhost:3000](http://localhost:3000). The repository includes a synthetic market fixture and recorded strategy proposals for offline research. The local setup creates its own runtime credentials. Optional integrations are described in the [project guide](PROJECT-GUIDE.md).

## Code and documentation

- [Execution and ledger](hellabandz/) contains the worker, command API, simulated fill logic, and ledger.
- [Web terminal](apps/web/) contains the Next.js interface and strategy marketplace.
- [Tests](tests/) covers the ledger and worker. Database tests require the local stack.
- [Architecture](docs/ARCHITECTURE.md), [invariants](docs/INVARIANTS.md), and [limitations](docs/LIMITATIONS.md) describe the system and its tradeoffs.
