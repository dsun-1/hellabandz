"""Repeat the offline coordinated backtest without touching the running services.

Run inside a container with --cpus=2 --memory=1g. Each pass starts a fresh
Python process, executes both venue modes, and retains its complete JSON result.
One warm-up pass is excluded; summaries are medians of per-pass statistics.
"""

from __future__ import annotations

import argparse
import hashlib
import importlib.metadata
import json
import os
import platform
import statistics
import subprocess
import sys
import time
from datetime import datetime, timezone
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def source_hash() -> str:
    paths = sorted([
        *ROOT.glob("hellabandz/**/*.py"), *ROOT.glob("hellabandz/**/*.sql"),
        *ROOT.glob("benchmarks/*.py"), ROOT / "Dockerfile", ROOT / "docker-compose.yml",
        ROOT / "pyproject.toml", ROOT / "uv.lock",
    ])
    digest = hashlib.sha256()
    for path in paths:
        digest.update(path.relative_to(ROOT).as_posix().encode() + b"\0"
                      + path.read_bytes().replace(b"\r\n", b"\n"))
    return digest.hexdigest()


def read_limit(name: str) -> str | None:
    path = Path("/sys/fs/cgroup") / name
    return path.read_text().strip() if path.exists() else None


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--warmups", type=int, default=1)
    parser.add_argument("--repetitions", type=int, default=3)
    args = parser.parse_args()
    if args.warmups < 0 or args.repetitions < 1:
        parser.error("warmups must be nonnegative and repetitions must be positive")
    args.output.mkdir(parents=True, exist_ok=True)
    manifest = json.loads((ROOT / "data/fixtures/synthetic_1h/manifest.json").read_text())
    before = source_hash()
    environment = {
        "captured_at_utc": datetime.now(timezone.utc).isoformat(),
        "python": platform.python_version(), "platform": platform.platform(),
        "machine": platform.machine(), "visible_logical_cpus": os.cpu_count(),
        "cpu_max": read_limit("cpu.max"), "memory_max": read_limit("memory.max"),
        "packages": {name: importlib.metadata.version(name)
                     for name in ("numpy", "pyarrow", "pydantic")},
        "source_sha256": before,
    }
    env = {**os.environ, "QS_LLM_PROVIDER": "offline", "PYTHONDONTWRITEBYTECODE": "1"}
    for key in ("OPENAI_API_KEY", "GEMINI_API_KEY", "GOOGLE_API_KEY", "ANTHROPIC_API_KEY"):
        env[key] = ""
    passes = []
    for index in range(args.warmups + args.repetitions):
        target = args.output / f"pass-{index}.json"
        start = time.perf_counter()
        completed = subprocess.run(
            [sys.executable, "-m", "hellabandz.trading.demo", "--json", str(target)],
            cwd=ROOT, env=env, text=True, capture_output=True, check=True,
        )
        elapsed = time.perf_counter() - start
        (args.output / f"pass-{index}.log").write_text(completed.stdout + completed.stderr)
        result = json.loads(target.read_text())
        passes.append({"index": index, "warmup": index < args.warmups,
                       "process_wall_s": elapsed, "result": result})
        print(f"pass={index} warmup={index < args.warmups} process_wall_s={elapsed:.3f}", flush=True)
    if before != source_hash():
        raise RuntimeError("source changed during measurement")
    summaries = {}
    for mode in ("historical_sim", "paper_clob"):
        all_runs = [next(r for r in p["result"]["runs"] if r["mode"] == mode) for p in passes]
        measured = [next(r for r in p["result"]["runs"] if r["mode"] == mode)
                    for p in passes if not p["warmup"]]
        if len({r["ledger_digest"] for r in all_runs}) != 1:
            raise RuntimeError(f"nondeterministic ledger digest for {mode}")
        if any(r["reconciliation_breaks"] or r["ledger_rejections"] for r in all_runs):
            raise RuntimeError(f"reconciliation or rejection failure for {mode}")
        summary = {key: statistics.median(r[key] for r in measured)
                   for key in ("cycles", "wall_s", "cycles_per_s", "cpu_s", "peak_rss_mb", "orders", "fills")}
        summary["cycle_latency_us"] = {
            key: statistics.median(r["timings_us"]["cycle"][key] for r in measured)
            for key in ("p50_us", "p95_us", "p99_us", "max_us")
        }
        summary["stage_p50_us"] = {
            key: statistics.median(r["timings_us"][key]["p50_us"] for r in measured)
            for key in ("market_data", "intents", "decision", "execution", "reconcile")
        }
        summary["wall_s_range"] = [min(r["wall_s"] for r in measured), max(r["wall_s"] for r in measured)]
        summary["ledger_digest"] = measured[0]["ledger_digest"]
        summary["all_passes_digest_match"] = True
        summary["reconciliation_breaks"] = 0
        summary["ledger_rejections"] = 0
        summaries[mode] = summary
    output = {"environment": environment, "dataset_manifest": manifest,
              "warmup_passes": args.warmups, "measured_passes": args.repetitions,
              "method": "fresh child process per pass; both modes sequential; medians of per-pass statistics",
              "exclusions": ["container startup", "data loading", "strategy warm-up", "AI research",
                             "data downloads", "HTTP/database durability", "Solana signing"],
              "summary": summaries, "passes": passes}
    (args.output / "summary.json").write_text(json.dumps(output, indent=2) + "\n")
    print(json.dumps(summaries, indent=2), flush=True)


if __name__ == "__main__":
    main()
