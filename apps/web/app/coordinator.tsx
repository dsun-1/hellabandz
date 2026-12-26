"use client";
import { useMemo, useState } from "react";
import { GitMerge, ShieldAlert, ShieldCheck, Gauge, Layers, TrendingUp, Waves, Repeat2, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Context, Job, Manifest, Portfolio, View as AppView, crashBand, familyName, money, pct, stamp } from "./model";
import { useResource } from "./data";
import { LineChart } from "./charts";
import { Empty, JsonView, Metric, Modal, Notice } from "./ui";
import { Hero, Sidebar, StrategyCard } from "./browse";

type Lat = { n: number; p50_us?: number; p95_us?: number; p99_us?: number };
type IntentRes = { intent_id: string; strategy_id: string; outcome: string; requested_qty: number; attributed_qty: number; approved_delta: number; reasons: string[] };
type Decision = { cycle: number; ts: number; instrument: string; venue: string; price: number; current_qty: number; aggregate_target_qty: number;
  intents: IntentRes[]; transfers: { from_strategy: string; to_strategy: string; qty: number; px: number }[];
  order: { client_order_id: string; side: string; qty: number; limit_px: number; tif: string; attribution: Record<string, number> } | null;
  cancel_order_id: string | null; portfolio_reasons: string[]; explanation: string };
type Intent = { strategy_id: string; strategy_version: string; instrument: string; target_weight_bps: number; score: number; reasons: string[]; features: Record<string, number> };
type Sleeve = { capital: number; cash: number; equity: number; pnl: number; realized: number; unrealized: number; fees: number; fills: number; positions: Record<string, { qty: number }> };
type State = { mode: string; venue: string; data_class: string; data_source: string; dataset_id: string; cycle: number; market_ts: number;
  freshness: Record<string, { age_s: number; needs_resync: boolean }>; kill_switch: boolean; kill_reason: string;
  account: { equity: number; cash: number; reserved_cash: number; market_value: number; fees: number; slippage: number; positions: Record<string, { qty: number; basis: number; mark: number }> };
  working_orders: { order_id: string; symbol: string; side: string; remaining: number; limit_px: number; venue: string }[];
  fills_by_venue: Record<string, number>; external_fills: number; intents: Intent[]; shadow_intents: Intent[];
  sleeves: Record<string, Sleeve>; unallocated_cash: number;
  strategies: { strategy_id: string; version: string; family: string; params: Record<string, number>; capital: number; hypothesis: string; failure_conditions: string }[];
  champions: Record<string, { version: string; weight: number; family: string; since: string }>;
  registry_history: { at: string; event: string; role: string; version: string; weight?: number; reasons?: string[] }[];
  timings: Record<string, Lat>; ledger_round_trip: Lat; ledger_calls: number; gateway: Record<string, number>;
  depth: Record<string, { bids: { px: number; qty: number }[]; asks: { px: number; qty: number }[]; label: string }>;
  intent_outcomes: Record<string, number> };
type EvalRow = { label: string; net_return: number; max_drawdown: number; sharpe: number; turnover_x_capital: number; funded?: boolean; weight?: number };
type Evaluation = { generated_at?: string; summary?: { markets: number; mean_excess: number; standard_error: number | null; ahead_in: number; equal_in: number };
  datasets?: { dataset_id: string; excess_vs_baseline: number; holdout_untouched: boolean; holdout_views: number; rows: Record<string, EvalRow>; critic: string[] }[] };
type View = { state: { content: State; created_at: string } | null; decisions: { content: Decision; created_at: string }[];
  summary: Record<string, unknown> | null; start: { sleeves: [string, string, number][]; shadow: string[] } | null; evaluation: Evaluation | null };

const OUTCOME_CLASS: Record<string, string> = { accepted: "pos", reduced: "warn", netted: "pos", deferred: "muted", rejected: "neg" };
const us = (l?: Lat) => !l || !l.n ? "—" : `${l.p50_us} / ${l.p95_us} / ${l.p99_us}`;

export function CoordinatorView({ pid, portfolio: selectedPortfolio, currency, go }: {
  pid: string; portfolio?: Portfolio | null; currency: string; go: (view: AppView) => void;
}) {
  const view = useResource<View>("/v1/coordinator", { portfolio_id: pid }, 3000);
  const equity = useResource<{ ts: string; equity: number }[]>("/v1/equity", { portfolio_id: pid, limit: 2000 }, 10000);
  const referenceContext = useResource<Context>("/v1/context", { portfolio_id: "main" }, 15000);
  const referenceEquity = useResource<{ ts: string; equity: number }[]>("/v1/equity", { portfolio_id: "main", limit: 2000 }, 15000);
  const referenceJobs = useResource<Job[]>("/v1/jobs", { portfolio_id: "main", include_cleared: "true" }, 15000);
  const [sym, setSym] = useState("");
  const [researchStrategy, setResearchStrategy] = useState("");
  const v = view.data;
  const s = v?.state?.content;
  const researchManifest = referenceContext.data?.manifest || null;
  const referenceCrash = crashBand(referenceJobs.data || undefined, "main", referenceEquity.data || undefined, referenceContext.data?.session);
  const researchDetail = researchManifest?.ranked.find(r => r.strategy_id === researchStrategy);
  const researchProposal = researchDetail && researchManifest?.proposals.find(p => p.agent_id === researchDetail.agent_id);
  const latest = useMemo(() => {
    const out: Record<string, Decision> = {};
    for (const d of v?.decisions || []) if (!out[d.content.instrument]) out[d.content.instrument] = d.content;
    return out;
  }, [v]);
  const instruments = Object.keys(latest).sort();
  const pick = sym && latest[sym] ? sym : instruments[0];
  const d = pick ? latest[pick] : undefined;
  if (view.error) return <Notice error>{view.error}</Notice>;
  if (!v) return <Empty>Loading coordinator...</Empty>;
  return <div className="home-grid coord-page-grid"><div className="home-main">
    <>
    <div className="section-title"><h1>Coordinator</h1><span className="muted">{pid}{s ? ` / cycle ${s.cycle} / market time ${stamp(s.market_ts)} / snapshot recorded ${stamp(v.state?.created_at)}` : ""}</span></div>
    {!s ? <Empty>No coordinated session on this portfolio yet. Go to Run, pick a research run, and press "Launch coordinated session".</Empty> : <>
      <div className="coord-strip">
        <span className="badge">Mode: {s.mode === "paper_clob" ? "Internal paper CLOB (simulated)" : s.mode}</span>
        <span className="badge">Data: {s.data_class} / {s.dataset_id}</span>
        <span className="badge">Freshest data {Math.min(...Object.values(s.freshness).map(f => f.age_s))}s old{Object.values(s.freshness).some(f => f.needs_resync) ? " / RESYNC NEEDED" : ""}</span>
        <span className={`badge ${s.kill_switch ? "bad" : ""}`}>{s.kill_switch ? <><ShieldAlert size={13} /> Kill switch ON ({s.kill_reason})</> : <><ShieldCheck size={13} /> Kill switch off</>}</span>
        <span className="badge">External fills: {s.external_fills} (paper only)</span>
      </div>
      <SleeveOverview state={s} openingCapital={selectedPortfolio?.state.initial_cash} equity={equity.data || []} />
      {researchManifest && <section className="coord-research-panel">
        <div className="section-title coord-research-heading"><div><h2>Training, validation &amp; combined research graph</h2><p className="muted">Saved run {researchManifest.run_id} on {researchManifest.dataset.dataset_id}. Its recorded paper replay belongs to <b>main</b>; the profitable paper overview above belongs to {pid}.</p></div><span className="badge">Historical reference</span></div>
        <Hero manifest={researchManifest} strategies={researchManifest.ranked} currency="USD" live={false} equity={referenceEquity.data || undefined} crash={referenceCrash} open={setResearchStrategy} />
        <div className="coord-research-grid">{researchManifest.ranked.map(strategy => <StrategyCard key={strategy.strategy_id} manifest={researchManifest} s={strategy} open={setResearchStrategy} />)}</div>
      </section>}
      <div className="metrics"><Metric label="Equity" value={money(s.account.equity)} /><Metric label="Cash" value={money(s.account.cash)} /><Metric label="Reserved cash" value={money(s.account.reserved_cash)} /><Metric label="Market value" value={money(s.account.market_value)} /><Metric label="Fees / slippage" value={`${money(s.account.fees)} / ${money(s.account.slippage)}`} /><Metric label="Intents (accepted / netted / reduced / deferred / rejected)" value={["accepted", "netted", "reduced", "deferred", "rejected"].map(k => s.intent_outcomes[k] || 0).join(" / ")} /></div>

      <section className="card coord-decision"><div className="section-title"><h2><GitMerge size={17} /> How the coordinator decided</h2>
        <div className="row">{instruments.map(i => <button key={i} className={i === pick ? "primary" : ""} onClick={() => setSym(i)}>{i}</button>)}</div></div>
        {!d ? <Empty>No decisions recorded yet.</Empty> : <>
          <p className="coord-sentence">{d.explanation}</p>
          <div className="metrics"><Metric label="Account holds" value={`${d.current_qty} lots`} /><Metric label="Aggregate target" value={`${d.aggregate_target_qty} lots`} /><Metric label="Last close" value={money(d.price)} /><Metric label="Order" value={d.order ? `${d.order.side} ${d.order.qty} @ ${money(d.order.limit_px)} ${d.order.tif}` : "none"} /></div>
          <div className="table-scroll"><table><thead><tr><th>Agent</th><th>Wanted</th><th>Held</th><th>Change given</th><th>Outcome</th><th>Why</th></tr></thead><tbody>
            {d.intents.map(r => <tr key={r.intent_id}><td>{r.strategy_id}</td><td>{r.requested_qty}</td><td>{r.attributed_qty}</td><td>{r.approved_delta > 0 ? "+" : ""}{r.approved_delta}</td><td className={OUTCOME_CLASS[r.outcome]}>{r.outcome}</td><td className="muted">{r.reasons.join(", ") || "—"}</td></tr>)}
          </tbody></table></div>
          {!!d.transfers.length && <p className="muted">Netted internally: {d.transfers.map(t => `${t.qty} from ${t.from_strategy} to ${t.to_strategy} at ${money(t.px)}`).join("; ")}. No market order was needed for that part.</p>}
          {!!d.portfolio_reasons.length && <p className="muted">Portfolio limits and gates: {d.portfolio_reasons.join(", ")}</p>}
          {d.order && <p className="muted">Order {d.order.client_order_id} carries lots for: {Object.entries(d.order.attribution).map(([k, q]) => `${k} ${q}`).join(", ")}.</p>}
        </>}
      </section>

      <section><h2>Agent intents at the recorded cycle</h2><div className="table-scroll"><table><thead><tr><th>Agent</th><th>Version</th><th>Instrument</th><th>Target weight</th><th>Score</th><th>Reasons</th></tr></thead><tbody>
        {s.intents.map(i => <tr key={i.strategy_id + i.instrument}><td>{i.strategy_id}</td><td className="mono">{i.strategy_version}</td><td>{i.instrument}</td><td>{pct(i.target_weight_bps / 10000)}</td><td>{i.score.toFixed(3)}</td><td className="muted">{i.reasons.join(", ")}</td></tr>)}
      </tbody></table></div>
        {!!s.shadow_intents.length && <p className="muted">Shadow (evaluated, not funded, never executed): {Array.from(new Set(s.shadow_intents.map(i => i.strategy_id))).map(k => `${k} wants ${pct((s.shadow_intents.find(i => i.strategy_id === k)?.target_weight_bps || 0) / 10000)}`).join("; ")}</p>}
      </section>

      <section className="operational-grid"><div><h2>Strategy sleeves</h2><div className="table-scroll"><table><thead><tr><th>Sleeve</th><th>Capital</th><th>Equity</th><th>P&L</th><th>Fees</th><th>Fills</th><th>Holdings</th></tr></thead><tbody>
        {Object.entries(s.sleeves).map(([k, sl]) => <tr key={k}><td>{k}</td><td>{money(sl.capital)}</td><td>{money(sl.equity)}</td><td className={sl.pnl < 0 ? "neg" : "pos"}>{money(sl.pnl)}</td><td>{money(sl.fees)}</td><td>{sl.fills}</td><td className="muted">{Object.entries(sl.positions).map(([p, x]) => `${p} ${x.qty}`).join(", ") || "cash"}</td></tr>)}
        <tr><td>unallocated</td><td colSpan={6}>{money(s.unallocated_cash)}</td></tr>
      </tbody></table></div><p className="muted">Sleeves add up exactly to the account: lots, cash, fees and total profit.</p></div>
        <div><h2>Working orders and fills</h2><div className="table-scroll"><table><thead><tr><th>Order</th><th>Side</th><th>Remaining</th><th>Limit</th><th>Venue</th></tr></thead><tbody>
          {s.working_orders.map(o => <tr key={o.order_id}><td className="mono">{o.order_id}</td><td>{o.side}</td><td>{o.remaining}</td><td>{money(o.limit_px)}</td><td>{o.venue}</td></tr>)}
        </tbody></table></div>{!s.working_orders.length && <p className="muted">No working orders.</p>}
          <p className="muted">Fills by venue: {Object.entries(s.fills_by_venue).map(([k, n]) => `${k}: ${n}`).join(", ") || "none yet"}. Paper fills are simulated and never shown as exchange fills.</p></div></section>

      <section className="operational-grid"><div><h2>Strategy versions and promotion</h2><div className="table-scroll"><table><thead><tr><th>Sleeve</th><th>Family</th><th>Version</th><th>Capital</th></tr></thead><tbody>
        {s.strategies.map(st => <tr key={st.strategy_id}><td>{st.strategy_id}</td><td>{st.family}</td><td className="mono">{st.version}</td><td>{money(st.capital)}</td></tr>)}
      </tbody></table></div>
        <div className="table-scroll"><table><thead><tr><th>When</th><th>Event</th><th>Role</th><th>Version</th><th>Detail</th></tr></thead><tbody>
          {s.registry_history.slice().reverse().map((h, i) => <tr key={i}><td className="muted">{stamp(h.at)}</td><td>{h.event}</td><td>{h.role || "—"}</td><td className="mono">{h.version || "—"}</td><td className="muted">{h.weight !== undefined ? `weight ${pct(h.weight)}` : (h.reasons || []).join(", ")}</td></tr>)}
        </tbody></table></div></div>
        <div><h2><Gauge size={17} /> Latency and resources</h2><div className="table-scroll"><table><thead><tr><th>Stage</th><th>p50 / p95 / p99, microseconds</th></tr></thead><tbody>
          {Object.entries(s.timings).map(([k, l]) => <tr key={k}><td>{k}</td><td className="mono">{us(l)}</td></tr>)}
          <tr><td>ledger round trip (HTTP + worker + DB)</td><td className="mono">{us(s.ledger_round_trip)}</td></tr>
        </tbody></table></div><p className="muted">Gateway: {Object.entries(s.gateway).map(([k, n]) => `${k} ${n}`).join(", ")}. Ledger calls {s.ledger_calls}.</p></div></section>

      <section><h2><Layers size={17} /> Order book depth</h2><p className="muted">{Object.values(s.depth)[0]?.label}</p><div className="coord-depth">
        {Object.entries(s.depth).map(([k, b]) => <div key={k} className="card"><b>{k}</b><table><tbody>
          {b.asks.slice().reverse().map((a, i) => <tr key={"a" + i}><td className="neg">{money(a.px)}</td><td>{a.qty}</td></tr>)}
          {b.bids.map((a, i) => <tr key={"b" + i}><td className="pos">{money(a.px)}</td><td>{a.qty}</td></tr>)}
        </tbody></table></div>)}</div></section>
    </>}
    <EvaluationPanel e={v.evaluation} />
    {v.summary && <JsonView label="Session summary" value={v.summary} />}
    </>
  </div>
  <Sidebar pid={pid} manifest={researchManifest} strategies={researchManifest?.ranked || []} port={selectedPortfolio} currency={currency} go={go} open={setResearchStrategy} />
  {researchDetail && researchManifest && <Modal title={familyName(researchDetail.family)} close={() => setResearchStrategy("")}>
    <p className="muted">Historical research run {researchManifest.run_id} / {researchDetail.strategy_id}</p>
    <div className="metrics"><Metric label="Training return" value={pct(researchDetail.train.net_return)} /><Metric label="Validation return" value={pct(researchDetail.validation.net_return)} /><Metric label="Allocation" value={pct(researchManifest.allocations.by_strategy[researchDetail.strategy_id]?.weight)} /></div>
    {researchProposal && <p>{researchProposal.proposal.rationale}</p>}<JsonView label="Parameters, gates and metrics" value={researchDetail} />
  </Modal>}
  </div>;
}

export function SleeveOverview({ state: s, openingCapital, equity }: {
  state: State; openingCapital?: number; equity: { ts: string; equity: number }[];
}) {
  const pnl = openingCapital !== undefined && openingCapital > 0 ? s.account.equity - openingCapital : undefined;
  const netReturn = pnl !== undefined ? pnl / openingCapital! : undefined;
  const curve = equity.map(p => [Date.parse(p.ts) / 1000, p.equity] as [number, number])
    .filter(p => Number.isFinite(p[0]) && Number.isFinite(p[1])).sort((a, b) => a[0] - b[0]);
  const signedMoney = (n: number) => `${n >= 0 ? "+" : "−"}${money(Math.abs(n))}`;
  const signedPct = (n: number) => `${n >= 0 ? "+" : ""}${pct(n)}`;
  const date = (ts: number) => new Date(ts * 1000).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  return <section className="coord-overview" aria-label="Multi-agent portfolio overview">
    <div className="card coord-overview-performance">
      <div className="coord-overview-balance">
        <span className="eyebrow">Recorded paper portfolio</span>
        <h2>Multi-agent performance</h2>
        <strong>{money(s.account.equity)}</strong>
        {pnl !== undefined && netReturn !== undefined
          ? <span className={`coord-overview-return ${pnl < 0 ? "neg" : "pos"}`}>{signedMoney(pnl)} <b>({signedPct(netReturn)})</b><small>since the account opened</small></span>
          : <span className="muted">Opening capital unavailable</span>}
        <p>{Object.keys(s.sleeves).length} funded sleeves · one execution account</p>
        <span className="badge">Historical simulation · paper fills</span>
      </div>
      <div className="coord-overview-curve">
        <div className="coord-overview-curve-heading"><span>Account equity</span><span className="muted">{curve.length ? `${date(curve[0][0])} – ${date(curve[curve.length - 1][0])}` : "Recorded history unavailable"}</span></div>
        <LineChart series={[{ name: "Paper portfolio equity", color: "#28d49b", values: curve }]} />
      </div>
    </div>
    <div className="coord-sleeve-grid">
      {Object.entries(s.sleeves).map(([id, sleeve]) => {
        const strategy = s.strategies.find(st => st.strategy_id === id);
        const sleeveReturn = sleeve.capital > 0 ? sleeve.pnl / sleeve.capital : undefined;
        const weight = openingCapital && openingCapital > 0 ? sleeve.capital / openingCapital : undefined;
        const holdings = Object.entries(sleeve.positions).filter(([, p]) => p.qty > 0);
        const family = strategy?.family || "";
        const FamilyIcon = family.includes("reversion") ? Repeat2 : family.includes("vol") ? Waves : TrendingUp;
        const meter = sleeveReturn === undefined ? undefined : Math.min(Math.abs(sleeveReturn) / .1 * 50, 50);
        return <article className="card coord-sleeve-card" key={id}>
          <div className="coord-sleeve-top">
            <span className={`coord-family-icon ${family.includes("reversion") ? "rose" : family.includes("vol") ? "blue" : "green"}`}><FamilyIcon size={17} /></span>
            <span className="eyebrow">{id.replaceAll("_", " ")}</span><span className="coord-paper-badge">PAPER</span>
          </div>
          <h3>{strategy ? familyName(strategy.family) : "Strategy sleeve"}</h3>
          <div className="coord-sleeve-primary"><div className="coord-sleeve-equity"><span className="muted">Sleeve equity</span><strong>{money(sleeve.equity)}</strong></div>
            <span className={`coord-sleeve-return ${sleeve.pnl < 0 ? "neg" : "pos"}`}>{sleeve.pnl < 0 ? <ArrowDownRight size={15} /> : <ArrowUpRight size={15} />}{sleeveReturn === undefined ? "Unavailable" : signedPct(sleeveReturn)}</span>
          </div>
          <div className="coord-sleeve-pnl"><span>Net paper P&amp;L</span><b className={sleeve.pnl < 0 ? "neg" : "pos"}>{signedMoney(sleeve.pnl)}</b></div>
          <div className="coord-sleeve-meter" role="img" aria-label={`Return on capital ${sleeveReturn === undefined ? "unavailable" : signedPct(sleeveReturn)}`}>
            <i className={sleeve.pnl < 0 ? "negative" : "positive"} style={meter === undefined ? undefined : { width: `${meter}%` }} />
          </div>
          <div className="coord-sleeve-meter-scale"><span>−10%</span><span>Return on capital</span><span>+10%</span></div>
          <div className="coord-sleeve-holdings">{holdings.length ? holdings.map(([symbol]) => <span className="coord-ticker" key={symbol}><i />{symbol}</span>) : <span className="muted">Cash position</span>}</div>
          <footer><span>{weight === undefined ? money(sleeve.capital) : `${pct(weight)} allocated`}</span><span>{sleeve.fills} paper fills</span></footer>
        </article>;
      })}
    </div>
  </section>;
}

function EvaluationPanel({ e }: { e: Evaluation | null }) {
  if (!e) return null;
  return <section className="card"><h2>Reference benchmark experiments</h2><Notice>Saved evaluation artifact across reference datasets. These are not results for the portfolio selected above. Open Simulation or Analytics for that portfolio?s recorded performance.</Notice>
    {e.summary && <p>Across {e.summary.markets} fresh synthetic markets nobody tuned on, the coordinated portfolio's held-out return minus the passive baseline averaged <b className={e.summary.mean_excess < 0 ? "neg" : "pos"}>{pct(e.summary.mean_excess)}</b> (standard error {e.summary.standard_error === null ? "n/a" : pct(e.summary.standard_error)}). It was ahead in {e.summary.ahead_in}, equal in {e.summary.equal_in} (nothing funded, so it held the baseline), and behind in {e.summary.markets - e.summary.ahead_in - e.summary.equal_in}.</p>}
    {(e.datasets || []).map(ds => <div key={ds.dataset_id}><h3>{ds.dataset_id} <span className="muted">{ds.holdout_untouched ? "held-out evaluated once" : `held-out viewed ${ds.holdout_views} times: not untouched`}</span></h3>
      <div className="table-scroll"><table><thead><tr><th>Portfolio</th><th>Return</th><th>Max drawdown</th><th>Sharpe</th><th>Turnover</th></tr></thead><tbody>
        {Object.entries(ds.rows).map(([k, r]) => <tr key={k}><td>{r.label}{r.funded !== undefined ? (r.funded ? ` (funded ${pct(r.weight || 0)})` : " (not funded)") : ""}</td><td className={r.net_return < 0 ? "neg" : "pos"}>{pct(r.net_return)}</td><td>{pct(r.max_drawdown ?? 0)}</td><td>{r.sharpe}</td><td>{r.turnover_x_capital}x</td></tr>)}
      </tbody></table></div><ul className="muted">{ds.critic.map((c, i) => <li key={i}>{c}</li>)}</ul></div>)}
  </section>;
}
