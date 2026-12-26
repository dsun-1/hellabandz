import { tutorialSections } from "./tutorial-content";
import type { View } from "./model";

export type TourStep = { id: string; section: string; title: string; body: string[]; view?: View; target: string; reveal?: string; inspect?: 'order' | 'replay' };
// Semantic anchors resolve the rendered control. Conditional controls remain
// explicit unavailable steps rather than pointing to an unrelated element.
const targets: Record<string, string[]> = {
  navigation: ['[aria-label="Main navigation"]', '@label:Portfolio', '@label:Refresh data', '@button:Guide', '@button:Tutorial', '[data-tour="ask-toggle"]', '[data-tour="sign-out"]'],
  markets: ['.pager', '@label:Research run', '.filters', '.strategy-card', '.sidebar', '.how-steps'],
  simulation: ['@label:Simulation agent budgets', '@label:Simulation market data', '@label:Simulation length', '@label:Simulation duration', '@button:Start simulation', '.sim-past', '.sim-status', '@label:Feed filter', '@button:Download full history', '@button:Stop'],
  research: ['@label:Research record', '@button:Canonical manifest', '@heading:Independent proposals & fitted strategies', '@heading:Supervisor allocation', '@heading:Recorded agent channel', '@heading:Solana research proof'],
  run: ['@label:Registered dataset', '@button:Launch research', '@label:Session research run', '@label:Session portfolio ID', '@label:Session steps', '@summary:Scheduled market-crash overlay', '@button:Launch isolated session', '@heading:Persisted jobs', '@button:Clear finished'],
  portfolio: ['@heading:Holdings', '@heading:Execution runtime', '@summary:Advanced: execution worker controls', '@label:Opening capital', '@label:Allocation capital', '@label:New portfolio ID', '@label:Kill switch'],
  orders: ['@label:History collection', '@button:Older', '@summary:Order request & decision', '[role="dialog"][aria-label^="Read-only replay"] .metrics', '@button:Cancel working order', '@summary:Advanced: manual paper order ticket', '@button:Submit order'],
  analytics: ['@heading:Agent P&L', '@heading:Frozen-period benchmark', '@heading:Risk decisions', '@heading:Command throughput'],
  coordinator: ['.coord-decision', '.coord-strip', '@heading:Strategy sleeves', '@heading:Working orders and fills', '@heading:Latency and resources', '@heading:Reference benchmark experiments'],
  audit: ['@button:Verify full ledger', '@heading:Recent ledger stream', '@button:Verify blockchain & records', '@button:Request new seal', '@button:Open Solana transaction'],
  marketplace: ['.market-controls', '.market-compare', '[data-tour="market-buy"]', '[data-tour-tab="owned"]', '@button:Cancel listing', '[data-tour-tab="activity"]', '@button:Publish latest research', '@summary:Frozen metrics, parameters and provenance'],
  metrics: ['@heading:Risk decisions', '@heading:Agent P&L', '@heading:Frozen-period benchmark', '@heading:Exposure'],
  ask: ['@label:Ask question', '[data-tour="ask-panel"] form button'],
};

const extra: Record<string, [string, string, string][]> = {
  navigation: [
    ['Search strategies', '@label:Search strategies', 'Type a strategy name, agent or symbol to filter Markets. This is not a live stock quote search.'],
    ['Categories', '[aria-label="Strategy categories"]', 'Momentum, Reversion and Volatility filter recorded strategy families.'],
    ['Session status', '.nav-live', 'Running means a paper session is running on this account; Idle means none is running.'],
    ['Connections and worker', '.scopebar', 'API, websocket, worker heartbeat and queued commands describe separate components. A healthy worker does not imply an active simulation.'],
    ['Enter an account ID', '@label:Portfolio ID', 'The footer selects an account by ID. Selecting does not create or fund it.'],
  ],
  markets: [['Held-out portfolio evidence', '.research-summary', 'These numbers summarize the frozen tournament portfolio, rather than a single strategy or the coordinated account.']],
  simulation: [
    ['Agent cards', '@heading:The agents', 'Each card explains a frozen rule, budget, holdings, P&L and latest recorded decision. Watch-only candidates have no trading budget.'],
    ['Account chart', '@heading:Account value over market time', 'The axis is historical market time. Account value combines funded sleeves and simulated costs.'],
    ['Agent feed filter', '@label:Agent filter', 'Narrow thinking, approvals, blocked requests and fills to one agent. Explanations are recorded commentary, not private model chain-of-thought.'],
  ],
  research: [
    ['Dataset and splits', '@summary:Dataset provenance, hash and chronological splits', 'Expand source, fingerprint, units and training/validation/test boundaries.'],
    ['Chosen parameters', '@summary:Fitted parameters and training search', 'Inspect the allowed grid and fitted values. The AI proposes supported families; deterministic code evaluates them.'],
    ['Gates and stability', '@summary:Validation, stability, score and gates', 'Inspect failed gates and stability before interpreting funding or return.'],
    ['Standalone evaluation', '@summary:Held-out standalone result', 'One strategy evaluated alone differs from portfolio performance and coordinated attribution.'],
  ],
  portfolio: [
    ['Equity and cash', '.view .metrics', 'Equity is cash plus marked holdings. Available cash subtracts buy reservations. Market value is holdings value, not profit.'],
    ['Agent risk budgets', '@heading:Agent allocations', 'Execution budgets are distinct from virtual strategy sleeves. Coordinated execution aggregates under one agent.'],
    ['Recovery evidence', '@summary:Recovery details', 'Inspect recovery records. Crash and Restart intentionally affect a process; the tour will not trigger them.'],
    ['Allocation agent', '@label:Allocation agent', 'Name a funded isolated execution agent. Coordinator budgets are protected.'],
  ],
  orders: [
    ['Search order history', '@label:Order ID search', 'Apply commits the ID filter; Clear restores the unfiltered snapshot.'],
    ['Advanced history filters', '@summary:Filters', 'Agent, symbol, status, outcome, event type, sequence and time fields depend on the selected collection.'],
    ['Buy or sell', '@label:Order side', 'Buying consumes cash and budget. Selling requires owned quantity. Both are paper commands.'],
    ['Market or limit', '@label:Order type', 'Market orders require a later bar. Limit orders also require an eligible price. No later bars means no new fills.'],
    ['Execution agent', '@label:Order agent', 'Choose a funded isolated agent. Coordinated accounts disable manual submission.'],
    ['Instrument', '@label:Order symbol', 'Choose an eligible symbol from this account dataset and policy.'],
    ['Quantity', '@label:Order quantity', 'Enter whole shares or representable base units as labeled. Risk may approve, reduce or reject it.'],
    ['Limit price', '@label:Limit price', 'Appears when you choose Limit. Uses quote currency per share/base unit.'],
    ['Refresh history', '@button:Load latest history', 'Pagination stays on a consistent snapshot until you request the latest sequence.'],
    ['Durable order command', '@summary:Durable commands', 'The durable request and response explain whether execution processed the command. A queued request is not a fill.'],
    ['Lifecycle fees and hashes', '@summary:Event, fees & hashes', 'Inspect acceptance, fills and closure with event sequence, fees and fingerprints. Replay reconstructs a recorded state without changing the ledger.'],
  ],
  analytics: [['Exposure chart', '@heading:Exposure', 'Exposure is invested marked value, not profit or reserved cash.'], ['Rule breakdown', '@heading:Rule breakdown', 'Counts explain recorded risk reductions and rejections.']],
  coordinator: [
    ['Recorded intents', '@heading:Agent intents at the recorded cycle', 'Targets and reasons belong to a timestamped cycle. Shadow intents receive no funding or execution.'],
    ['Versions and promotion', '@heading:Strategy versions and promotion', 'Versions freeze parameters. Promotion history records budget decisions.'],
    ['Synthetic depth', '@heading:Order book depth', 'Bid/ask ladders are simulated depth derived from bars, not actual exchange liquidity.'],
  ],
  audit: [['Projection digests', '@summary:Verification digests', 'Stored/replayed fingerprints must match and the hash chain must pass.'], ['Covered records and wallet', '@summary:Coverage and trusted public wallet', 'Inspect covered record sets and public signer. Private keys stay out of the browser.'], ['Receipt', '@button:Download receipt', 'The receipt contains the manifest for independent verification; the blockchain contains its digest.']],
  marketplace: [
    ['Demo identity and wallet', '@label:Marketplace account', 'Shared demo identities have virtual credits separate from trading cash. Switching changes inventory and receipts.'],
    ['Evaluation window', '@label:Evaluation period', 'Choose training, validation or held-out results. Compare matching datasets and periods.'],
    ['Sort listings', '@label:Sort marketplace', 'Sort by Sharpe, net return, drawdown or ask. An asking price is not an investment return.'],
    ['Search listings', '@label:Search marketplace', 'Find a recorded strategy, run, agent or symbol.'],
    ['Choose a seller', '@label:Sale offer', 'This unsubmitted ticket lets you choose a seller and inspect the price. The tour opens it for explanation and never confirms a purchase.'],
    ['Purchase quantity', '@label:Buy quantity', 'Quantity must fit inventory and your virtual balance. Confirmation transfers credits and licenses atomically.'],
    ['Confirm a purchase', '@button:Confirm license purchase', 'This spends demo credits. The tour never presses it; identical retries reuse the request ID.'],
    ['Resale quantity', '@label:Sell quantity', 'The tour opens an unsubmitted resale ticket when you own licenses. Publishing moves listed units into escrow; opening the ticket changes no inventory.'],
    ['Resale asking price', '@label:Resale price', 'Choose a positive per-license price with at most two decimals. Publishing creates an offer, not an instant sale.'],
    ['Publish an offer', '@button:Publish resale listing', 'This reserves licenses for buyers. Cancel returns unsold inventory. The tour never publishes an offer.'],
  ],
  metrics: [['Sharpe', '@heading:Frozen-period benchmark', 'Sharpe measures return relative to variability using the recorded annualization. Compare matching periods, costs and sample sizes.'], ['Maximum drawdown', '@heading:Frozen-period benchmark', 'Maximum drawdown is the largest equity decline from a prior peak. Lower drawdown does not guarantee lower future losses.'], ['Returns and costs', '@heading:Agent P&L', 'Net return uses the opening and ending values for the relevant period. Fees are explicit charges; simulated fill prices already include slippage, so do not subtract it twice.']],
  run: [['Replay speed', '@label:Session speed', 'Zero means maximum speed; otherwise choose up to 100 steps/second.'], ['Crash timing', '@label:Crash fraction', 'Appears after you enable the isolated crash overlay. The fraction identifies the replay point, not a worker-process crash.']],
};

export const tourChapters = tutorialSections.filter(s => s.id !== 'start');
export const tourSteps: TourStep[] = tourChapters.flatMap(section => {
  const view = section.id === 'metrics' ? 'analytics' : section.view;
  const overview: TourStep = { id: `${section.id}:overview`, section: section.id, title: section.title, body: section.steps, view,
    target: section.id === 'navigation' ? '[aria-label="Main navigation"]' : section.id === 'ask' ? '[data-tour="ask-panel"]' : '.view h1, .home-main' };
  const steps = section.controls.map(([title, body], i): TourStep => ({ id: `${section.id}:${i}`, section: section.id, title, body: [body], view,
    target: targets[section.id]?.[i] || 'main', inspect: section.id === 'orders' && [2,3,4].includes(i) ? (i === 3 ? 'replay' : 'order') : undefined,
    reveal: section.id === 'marketplace' ? (i === 3 || i === 4 ? 'owned' : i === 5 ? 'activity' : i === 7 ? 'details' : 'discover') : undefined }));
  const more = (extra[section.id] || []).map(([title, target, body], i): TourStep => ({ id: `${section.id}:extra:${i}`, section: section.id, title, body: [body], view, target,
    inspect: section.id === 'orders' && (title.startsWith('Durable') || title === 'Lifecycle fees and hashes') ? 'order' : undefined,
    reveal: section.id === 'marketplace' ? (title.startsWith('Resale') || title === 'Publish an offer' ? 'sell' : ['Choose a seller','Purchase quantity','Confirm a purchase'].includes(title) ? 'buy' : 'discover') : undefined }));
  return [overview, ...steps, ...more];
});
