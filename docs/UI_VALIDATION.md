# UI fixes and verified demo flows

Verified locally on 2026-10-11 against the API, Postgres execution workers, auditor and the rebuilt web application. All trading and marketplace funds were virtual. Existing `main` portfolio funds were preserved; trading checks used separate demo accounts.

## Changes

- Header activity reflects the selected account's persisted session job rather than always claiming Live. Worker health and session activity remain separate.
- Successful mutations invalidate loaded resources; jobs, account context and dataset availability also refresh periodically. Order history explicitly identifies its recorded snapshot and offers a latest-history refresh.
- Run disables coordinated execution for unsupported crypto data and for the isolated-only crash overlay. It explains registry-based coordination versus tournament allocation.
- Frozen research, recorded session overlays, coordinator snapshots and reference experiments have distinct labels and timestamps.
- Advanced manual and worker controls explain their effects. Manual order submission and allocation changes are blocked for coordinator-owned accounts in the UI and API, preserving sleeve attribution.
- Marketplace cards and inventories identify research runs and strategy versions. Buying a license explicitly does not deploy it.
- Audit is available in navigation. Ledger verification requires both chain integrity and matching replay; blockchain results identify a verification snapshot.
- Beginner explanations no longer present one allocation split, risk limit or performance threshold as universal. An interactive tour highlights rendered controls across all tabs, with Next/Back, automatic scrolling, section jumps and a downloadable reference guide.

## Actions actually exercised

| Flow | Observed result |
|---|---|
| Coordinated paper execution | `ui-guide-8eadfbd3` completed 100 steps. All 565 ledger events passed chain verification and replay matched the stored digest `685500b6892234f64fc61d0587a97f0ef9fd107a4111d55e999fd665b72213a0`. |
| Isolated market-crash replay | `ui-isolated-bbea60c6` completed eight steps with a scheduled crash halfway through. All 95 events passed chain and projection verification. |
| Start/stop from Simulation UI | Launched `sim-mv41297w` through the browser and stopped at 10/100 steps. Results showed an early stop and the header changed to Idle without a page reload. |
| Manual execution and risk controls | Fresh `ui-manual-054dbe4f`: registered/opened, allocated capital, bought and filled on the next bar, retried the identical request, canceled a limit order, enabled the kill switch and observed rejection, disabled it, sold and recorded realized P&L. Its 16 events passed chain and replay checks. |
| Coordinator ownership | Manual order and allocation attempts returned HTTP 409; the manual order button was also disabled in the browser. Normal coordinated startup and execution completed. |
| Marketplace browser transactions | Bought one license for 100 credits, resold it between demo identities for 105, listed it for 110 and canceled that listing. Persisted inventory and escrow matched the browser. Final buyer/seller balances were 9,800.50 / 9,799.50 credits. |
| Order inspection and replay | Opened a real coordinated order lifecycle, then reconstructed its fill event. Before/after state, cash movement and fee were displayed without resubmitting an order. |
| Ask | Asked about actual account exposure. The read-only response used LLM mode and the selected account's recorded positions, equity and open-order count. |
| Solana records | Verified finalized Devnet commitments against all 16 covered record sets. After the auditor sealed later demo actions, the final browser verification reported 11,477 sealed records and zero pending changes at that snapshot. |
| Simulation export | Downloaded and parsed the full `simulation-sim-mv41297w.json` trace: 1,091,060 bytes with decisions, trades, history, messages, ledger events and final account state. |
| Earlier reference guide | Downloaded the original reference guide and confirmed it matched the source. The replacement interactive tour is validated separately below. |
| Build | Production compilation, TypeScript checks, static generation and route tracing passed. Final production server serves localhost:3000. |

Local raw check results are under `artifacts/ui-guide-validation/`; they are runtime evidence, not required source files.

## Limits of this validation

These are representative completed actions, not proof that every input, provider, browser or failure sequence works. Full `make prove` and `make bench` were not rerun for these UI changes. Worker crash/restart was not fault-injected in this pass, and every AI review provider was not exercised.

Historical/synthetic paper fills are not broker executions. Marketplace identities and licenses are a virtual-credit demo. Solana Devnet verification depends on the RPC and verifies the covered records at the seal; new activity can become pending afterward. The tutorial documents these boundaries.

## Interactive tutorial revision

The former reference modal is replaced by a walkthrough pointing to real UI controls. Users can tour all tabs, the current tab or a selected section; Next/Back, progress, keyboard navigation and automatic scrolling move the spotlight. Collapsed explanation panels open for their step and close afterward if originally closed. Conditional states are explained rather than silently pointing at unrelated elements. The tour can open unsubmitted marketplace tickets but never submits orders, launches jobs, changes budgets, confirms purchases or triggers worker controls.

The retired alternative-data lab UI, module, catalog seed and analysis endpoints were removed. Existing records and the legacy audit table are retained so finalized proofs and historical credit conservation remain intact. The catalog exposes only evaluated strategies, and new purchases/resale offers reject retired assets.

Revision checks: the production build passed; the four focused marketplace integration tests passed, including conservation, retries and removed-route checks. Browser checks covered section navigation across every main tab, simulation launcher highlights, automatic expansion of the manual order ticket, and pointing inside an unsubmitted purchase ticket. There were no new trading runs or license transactions during the tour checks.

During the API removal deployment, a startup SQL alias error was found and fixed. The API interruption stopped the previously active `sim-mv41hcbu` paper replay; its saved partial results remain available. The API is healthy again; that replay was not silently restarted.

The final tour contains 145 steps across all ten main tabs, header controls, Ask and metrics. Browser checks also confirmed automatic read-only order-lifecycle/replay inspection. Section and individual-step jumps let users avoid repeating the whole walkthrough.
