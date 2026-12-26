"use client";
import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { BookOpen, ChevronDown, X, FlaskConical, Scale, Radio, ShieldCheck, Briefcase, ListOrdered, BarChart3, Play, MessageCircle, Store } from "lucide-react";
import { Manifest, View } from "./model";

/* ------------------------------------------------------------------ hints state (localStorage, SSR-safe) */

type Hints = { on: boolean; setOn: (v: boolean) => void; dismissed: string[]; dismiss: (k: string) => void; reset: () => void };
const HintsContext = createContext<Hints>({ on: true, setOn: () => {}, dismissed: [], dismiss: () => {}, reset: () => {} });
const KEY = "qs.hints.v1";

function read(): { on: boolean; dismissed: string[] } {
  try { const v = JSON.parse(localStorage.getItem(KEY) || "null"); if (v && typeof v.on === "boolean" && Array.isArray(v.dismissed)) return v; } catch { /* storage unavailable */ }
  return { on: true, dismissed: [] };
}
function write(v: { on: boolean; dismissed: string[] }) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* storage unavailable */ } }

export function HintsProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<{ on: boolean; dismissed: string[] }>({ on: true, dismissed: [] });
  useEffect(() => { setS(read()); }, []);
  const update = (v: { on: boolean; dismissed: string[] }) => { setS(v); write(v); };
  return <HintsContext.Provider value={{
    on: s.on, dismissed: s.dismissed,
    setOn: on => update({ ...s, on }),
    dismiss: k => update({ ...s, dismissed: [...new Set([...s.dismissed, k])] }),
    reset: () => update({ on: true, dismissed: [] }),
  }}>{children}</HintsContext.Provider>;
}
export const useHints = () => useContext(HintsContext);

/* ------------------------------------------------------------------ glossary */

export const GLOSSARY: Record<string, string> = {
  "sharpe": "Return relative to volatility under the recorded annualization convention. Compare the same data and period; a high value alone does not establish reliability.",
  "sr": "Return relative to volatility under the recorded annualization convention. Compare the same data and period.",
  "max drawdown": "The worst drop from a high point. 10% means at one moment the account was 10% below its best value.",
  "drawdown": "The worst drop from a high point. 10% means at one moment the account was 10% below its best value.",
  "training": "The earliest research period used to select strategy parameters. See the dataset record for exact dates.",
  "validation": "A later research period used to judge candidates and allocate capital. See the recorded policy and dates.",
  "held-out": "The final evaluation period, excluded from parameter selection. Repeated exploration means it is no longer untouched evidence.",
  "held-out test": "The final evaluation period, excluded from parameter selection. Frozen results and later exploratory replays are separate records.",
  "allocation": "The simulated risk budget assigned under the recorded policy. Research-approved and experimental budgets differ; check the session configuration.",
  "allocated": "Simulated capital assigned under the recorded research or experiment policy.",
  "equity": "Cash plus the current value of everything owned. The account's total worth right now.",
  "available cash": "Cash that is not set aside for orders still waiting to fill. This is what agents can still spend.",
  "reserved cash": "Cash set aside for buy orders that haven't filled yet, so two agents can never spend the same dollar.",
  "market value": "What all current holdings are worth at the latest prices.",
  "realized p&l": "Profit or loss that is locked in because shares were actually sold.",
  "fees / slippage": "Trading costs. Fees are a per-share charge; slippage is paying a little more (or receiving a little less) than the quoted price.",
  "slippage": "Paying a little more (or receiving a little less) than the quoted price. Real trading always has some; we simulate it.",
  "fills": "Trades that actually happened. An order can fill completely, partly, or not at all.",
  "held-out fills": "How many trades happened during the sealed out-of-sample test period.",
  "held-out net return": "Profit or loss in the recorded final evaluation period. Later exploratory replays are separate experiments.",
  "held-out sharpe": "Return relative to volatility in the recorded final evaluation period. Interpret alongside drawdown, fills and sample size.",
  "held-out max drawdown": "The worst drop from a high point during the sealed out-of-sample test period.",
  "net return": "Total profit or loss as a percentage of the starting money.",
  "training return": "Profit or loss on the training period, the data the strategy was tuned on. Easy to look good here.",
  "validation return": "Profit or loss on data the strategy never saw while being tuned. This is the number that matters.",
  "gates": "Recorded pass/fail checks for funding. Thresholds and passive-core rules depend on the research policy.",
  "score": "Recorded ranking score used by the selected research policy. Inspect its formula and evidence in Research.",
  "stability": "Consistency across the recorded validation slices. Inspect the research record for the number and definition of slices.",
  "kill switch": "Blocks new buying without liquidating existing holdings. Can be operator-controlled or triggered by the recorded risk policy.",
  "digest": "A short fingerprint (SHA-256) of the whole account state. If anything changes, even one cent, the fingerprint changes.",
  "hash chain": "Each ledger record includes the fingerprint of the one before it, so editing any old record breaks every fingerprint after it.",
  "paper trading": "Simulated trading with virtual capital. No real broker, no real orders, no real funds.",
  "momentum": "Bets that prices moving up keep moving up (trend-following).",
  "mean reversion": "Bets that prices that moved too far will snap back toward normal.",
  "volatility": "Owns less when the market is wild and more when it is calm.",
  "breakout": "Buys when a price jumps above its recent high, sells if it falls back below its recent low.",
  "rsi": "Buys after a stretch of heavy selling (low RSI) and sells once the price has bounced back.",
  "vs core": "Out-of-sample return minus a passive equal-weight hold of every symbol. Positive means the strategy beat just buying and holding on data it was not tuned on.",
  "passive core": "Equal-weight buy-and-hold of every symbol. Capital no strategy has earned stays here.",
  "trend": "Holds a stock only while it is up over the last few weeks, and steps aside when it isn't.",
  "frozen": "This research is finished and locked: strategies, settings and allocations can't change anymore.",
  "live": "Running means a paper replay job is active. Idle means no active replay was found; a healthy worker alone does not mean agents are trading.",
};

export function Term({ children, k, def }: { children: ReactNode; k?: string; def?: string }) {
  const { on } = useHints();
  const text = def || GLOSSARY[(k || (typeof children === "string" ? children : "")).toLowerCase()];
  if (!text || !on) return <>{children}</>;
  return <span className="term" tabIndex={0}>{children}<span className="term-tip" role="tooltip">{text}</span></span>;
}

/* ------------------------------------------------------------------ risk rules in plain English */

export const RULES: Record<string, string> = {
  R0_PORTFOLIO_NOT_OPEN: "Account not opened yet",
  R1_MAX_ORDER_VALUE: "Order too big (max 25% of account)",
  R2_AGENT_ALLOCATION: "Over the agent's budget",
  R2_ALLOCATIONS_EXCEED_EQUITY: "Budgets exceed the account",
  R3_GROSS_EXPOSURE: "Too much invested (max 90%)",
  R4_BUYING_POWER: "Not enough free cash",
  R5_POSITION: "Selling more than it owns",
  R5_NO_POSITION: "Can't sell what it doesn't own",
  R6_INVALID_QTY: "Invalid quantity",
  R6_INVALID_LIMIT: "Invalid limit price",
  R6_LIMIT_OUTSIDE_BAND: "Limit price too far from market",
  R6_UNKNOWN_SYMBOL: "Unknown stock",
  R7_STALE_SIGNAL: "Decision used old prices",
  R7_FUTURE_SIGNAL: "Decision used future prices",
  R8_DUPLICATE_ID_DIFFERENT_PAYLOAD: "Order ID reused with new details",
  R9_KILL_SWITCH: "Emergency stop is on",
};
export const ruleText = (code: string) => RULES[code] || code.replaceAll("_", " ").toLowerCase();

export function RuleLabel({ code, className = "" }: { code: string; className?: string }) {
  return <span className={`rule-label ${className}`} title={code}>{ruleText(code)}</span>;
}

/* ------------------------------------------------------------------ page intros */

type Intro = { icon: ReactNode; line: string; more?: string[] };
const fmt = (ts?: number) => ts ? new Date(ts * 1000).toLocaleDateString(undefined, { month: "short", year: "numeric" }) : "?";

function intros(manifest: Manifest | null): Record<View | "ask", Intro> {
  const sp = manifest?.dataset.splits;
  const dates = sp ? `Training ${fmt(sp.train?.[0])} – ${fmt(sp.train?.[1])} · validation ${fmt(sp.validation?.[0])} – ${fmt(sp.validation?.[1])} · out-of-sample test ${fmt(sp.test?.[0])} – ${fmt(sp.test?.[1])}.` : "History is split into training, validation and out-of-sample test periods.";
  return {
    marketplace: { icon: <Store size={18} />, line: "Compare strategies and buy or resell their demo licenses with virtual credits. This wallet is separate from your paper-trading account.",
      more: ["Compare returns, Sharpe and maximum drawdown on the same dataset and evaluation period.", "My licenses shows what you own. Listing a license reserves it until it sells or you cancel."] },
    browse: { icon: <Store size={18} />, line: `${manifest?.proposals.length || "Several"} AI agents proposed quantitative strategies, validated out of sample, with simulated capital allocated under the recorded policy.`,
      more: ["Each card is one agent's strategy. Green pills are returns; the validation one is what counts.", "The chart compares frozen evaluation evidence with a matching isolated paper session when available. Coordinated execution uses a separate registry.", "Everything is simulated. Read the recorded opening capital; manually opened accounts can use a different amount."] },
    portfolio: { icon: <Briefcase size={18} />, line: "Your selected paper account: cash, holdings, agent budgets and results at the latest applied market prices.",
      more: ["Equity = cash + the value of everything owned.", "Reserved cash is set aside for orders still waiting, so agents can never double-spend.", "The kill switch here is an emergency stop that blocks new buying."] },
    orders: { icon: <ListOrdered size={18} />, line: "Every trade an agent tried to make, and what the risk engine decided: approve, shrink, or reject.",
      more: ["APPROVE: allowed as asked. REDUCE: allowed, but made smaller to fit a limit. REJECT: blocked.", "The grey line under each decision says which rule decided it.", "The Advanced ticket supports manual isolated orders. Coordinator-owned accounts disable it; orders need replay bars to fill."] },
    research: { icon: <FlaskConical size={18} />, line: "How the strategies were made: what each agent proposed, how it was tuned on old data, and how it scored on data it never saw.",
      more: [dates, "Agents only saw statistics from the tuning period. They choose among supported strategy families and cannot submit executable trading code.", "Failed candidates are unfunded in approved mode. Experimental simulations explicitly assign paper budgets without promoting rejected candidates."] },
    audit: { icon: <ShieldCheck size={18} />, line: "Check recorded money movements: every event is fingerprinted and chained, so the books can be rebuilt and checked.",
      more: ["\"Verify full ledger\" re-plays every recorded event from scratch and compares the result with the stored account.", "If anyone edited a single record, the fingerprints would stop matching."] },
    analytics: { icon: <BarChart3 size={18} />, line: "Performance over time: profit per agent, how much money is invested, and how it compares to just buying and holding.",
      more: ["Exposure is how much of the account is invested in stocks rather than sitting in cash.", "The benchmark shows what simply buying every stock equally and holding would have done."] },
    coordinator: { icon: <Play size={18} />, line: "One coordinator, one execution account: every agent's request for a stock becomes at most one order, and this page shows exactly why.",
      more: ["Agents send intents (how much they want to hold), never orders.", "Opposite requests are netted between agents without trading; only the net difference goes to the paper order book.", "Fills here are simulated against a synthetic liquidity ladder built from price bars. They are not exchange fills."] },
    simulation: { icon: <Play size={18} />, line: "Watch a whole simulation play out: the market replays from start to finish while each agent trades, and you see what it was thinking and how it ended.",
      more: ["Each agent's trading rule is fixed code. AI selects supported rule parameters during research and may explain recorded cycles or respond to an isolated scripted crash. Fixed strategy code and risk checks determine orders.", "Every order shows what the agent wanted and what the risk engine decided: approve, shrink, or block.", "Results appear when the replay ends, including a comparison with simply buying and holding."] },
    run: { icon: <Play size={18} />, line: "Start your own experiment: pick a dataset, let the AI agents research it, then replay the market with them trading.",
      more: ["Step 1: Launch research. Research agents propose candidates; the recorded policy determines funding. Provider latency and dataset size affect runtime.", "Step 2: Launch a session from that research. The out-of-sample test period replays as a simulated market, optionally with a synthetic crash.", "Each session uses a fresh portfolio, so nothing you did before is overwritten."] },
    ask: { icon: <MessageCircle size={18} />, line: "Ask anything about what's happening. Answers come from the real records, not guesses.",
      more: ["Try: \"Why was the last order rejected?\" or \"Which agent performed best?\"", "This can only read; it can't place or change trades."] },
  };
}

export function PageIntro({ view, manifest }: { view: View | "ask"; manifest: Manifest | null }) {
  const { on, dismissed, dismiss } = useHints();
  const [open, setOpen] = useState(false);
  if (!on || dismissed.includes(view)) return null;
  const it = intros(manifest)[view];
  return <div className="intro" role="note">
    <span className="intro-icon">{it.icon}</span>
    <div className="intro-body">
      <p className="intro-line">{it.line}</p>
      {open && it.more && <ul className="intro-more">{it.more.map(m => <li key={m}>{m}</li>)}</ul>}
    </div>
    {it.more && <button className="intro-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Less" : "Learn more"}<ChevronDown size={14} className={open ? "flip" : ""} /></button>}
    <button className="intro-close" aria-label="Hide this tip" title="Hide this tip" onClick={() => dismiss(view)}><X size={15} /></button>
  </div>;
}

/* ------------------------------------------------------------------ how it works */

export function HowItWorks({ go }: { go: (v: View) => void }) {
  const { on, dismissed, dismiss } = useHints();
  if (!on || dismissed.includes("how")) return null;
  const steps = [
    { n: 1, icon: <FlaskConical size={18} />, t: "Research", d: "A team of AI agents study the market; each proposes a strategy", v: "research" as View },
    { n: 2, icon: <Scale size={18} />, t: "Test", d: "Judged on data they never saw. Overfitters get $0", v: "research" as View },
    { n: 3, icon: <Radio size={18} />, t: "Trade", d: "Market replays live. 10 risk rules check every order", v: "orders" as View },
    { n: 4, icon: <ShieldCheck size={18} />, t: "Verify", d: "Replay the books and inspect finalized Solana seals", v: "audit" as View },
  ];
  return <div className="how card">
    <div className="how-head"><span className="eyebrow"><BookOpen size={13} /> How HellaBandz works</span>
      <button className="intro-close" aria-label="Hide how it works" title="Hide" onClick={() => dismiss("how")}><X size={15} /></button></div>
    <div className="how-steps">{steps.map(s => <button key={s.n} className="how-step" onClick={() => go(s.v)}>
      <span className="how-n">{s.n}</span><span className="how-icon">{s.icon}</span>
      <span><b>{s.t}</b><small>{s.d}</small></span></button>)}</div>
  </div>;
}

/* ------------------------------------------------------------------ header toggle */

export function GuideToggle() {
  const { on, setOn, reset } = useHints();
  // Off -> on also restores any tips that were individually hidden.
  return <button className={`ghost-pill guide ${on ? "on" : ""}`} aria-pressed={on} title={on ? "Hide beginner tips" : "Show beginner tips"}
    onClick={() => on ? setOn(false) : reset()}>
    <BookOpen size={15} />Guide
  </button>;
}
