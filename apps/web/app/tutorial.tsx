"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Crosshair, X } from "lucide-react";
import type { View } from "./model";
import { tutorialMarkdown } from "./tutorial-content";
import { tourChapters, tourSteps } from "./tour-steps";

type Rect = { left: number; top: number; width: number; height: number };
function locate(target: string): HTMLElement | undefined {
  if (!target.startsWith('@')) return document.querySelector<HTMLElement>(target) || undefined;
  const [kind, ...rest] = target.slice(1).split(':');
  const text = rest.join(':').toLowerCase();
  if (kind === 'label') return document.querySelector<HTMLElement>(`[aria-label="${CSS.escape(rest.join(':'))}"]`) || undefined;
  const nodes = Array.from(document.querySelectorAll<HTMLElement>(kind === 'heading' ? 'h1,h2,h3' : kind === 'summary' ? 'summary,label' : 'button,a'))
    .filter(n => !n.closest('[data-tour-ui]'));
  const normalized = (n: HTMLElement) => n.textContent?.replace(/\s+/g, ' ').trim().toLowerCase() || '';
  return nodes.find(n => normalized(n) === text) || nodes.find(n => normalized(n).startsWith(text));
}
function download() {
  const href = URL.createObjectURL(new Blob([tutorialMarkdown()], { type: 'text/markdown;charset=utf-8' }));
  const a = document.createElement('a'); a.href = href; a.download = 'HellaBandz-UI-Guide.md'; a.click(); setTimeout(() => URL.revokeObjectURL(href), 1000);
}
export function Tutorial({ current, go, close, showAsk }: { current: View; go: (view: View) => void; close: () => void; showAsk: (open: boolean) => void }) {
  const [index, setIndex] = useState<number | null>(null), [scope, setScope] = useState('all');
  const [rect, setRect] = useState<Rect | null>(null), [viewport, setViewport] = useState({ width: 1000, height: 800 });
  const [missing, setMissing] = useState(false), [disabled, setDisabled] = useState(false), [complete, setComplete] = useState(false);
  const inspecting = useRef<'order' | 'replay' | null>(null);
  const card = useRef<HTMLElement>(null), callbacks = useRef({ go, showAsk, close });
  callbacks.current = { go, showAsk, close };
  const step = index === null ? undefined : tourSteps[index];
  const chapter = tourChapters.find(c => c.id === step?.section);
  const available = tourSteps.map((s, i) => ({ s, i })).filter(({ s }) => scope === 'all' || s.section === scope);
  const position = available.findIndex(({ i }) => i === index);
  function start(section: string, all = false) {
    setScope(all ? 'all' : section); setComplete(false);
    setIndex(tourSteps.findIndex(s => s.section === section));
  }
  function move(delta: number) {
    const next = available[position + delta];
    if (next) setIndex(next.i);
    else if (delta > 0) { setComplete(true); setIndex(null); setRect(null); callbacks.current.showAsk(false); }
  }
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    card.current?.focus({ preventScroll: true });
    return () => { window.dispatchEvent(new CustomEvent('qs-tour-marketplace', { detail: 'close' })); document.querySelector<HTMLElement>('[role="dialog"][aria-label^="Read-only replay"] [aria-label="Close details"]')?.click(); if (inspecting.current === 'order') document.querySelector<HTMLElement>('[role="dialog"][aria-label="Order lifecycle"] [aria-label="Close details"]')?.click(); previous?.focus({ preventScroll: true }); };
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); callbacks.current.close(); }
      if ((e.target as HTMLElement)?.matches('input,textarea,select,summary,button,a,[contenteditable="true"]')) return;
      if (step && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); move(e.key === 'ArrowRight' ? 1 : -1); }
    };
    window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key);
  });
  useEffect(() => {
    if (!step) {
      window.dispatchEvent(new CustomEvent('qs-tour-marketplace', { detail: 'close' }));
      document.querySelector<HTMLElement>('[role="dialog"][aria-label^="Read-only replay"] [aria-label="Close details"]')?.click();
      if (inspecting.current === 'order') document.querySelector<HTMLElement>('[role="dialog"][aria-label="Order lifecycle"] [aria-label="Close details"]')?.click();
      inspecting.current = null;
      return;
    }
    setRect(null); setMissing(false); setDisabled(false);
    if (step.view) callbacks.current.go(step.view);
    callbacks.current.showAsk(step.section === 'ask');
    if (!step.inspect || step.inspect !== inspecting.current) {
      document.querySelector<HTMLElement>('[role="dialog"][aria-label^="Read-only replay"] [aria-label="Close details"]')?.click();
      if (step.inspect !== 'order' && inspecting.current === 'order') document.querySelector<HTMLElement>('[role="dialog"][aria-label="Order lifecycle"] [aria-label="Close details"]')?.click();
    }
    inspecting.current = step.inspect || null;
    const opened = new Set<HTMLDetailsElement>();
    let frame = 0, scrolled: HTMLElement | undefined;
    const measure = () => {
      frame = 0;
      setViewport({ width: window.innerWidth, height: window.innerHeight });
      if (step.reveal && !locate(step.target)) window.dispatchEvent(new CustomEvent('qs-tour-marketplace', { detail: step.reveal }));
      if (step.inspect && !locate(step.target)) {
        const selector = step.inspect === 'order' ? 'tbody button.link' : '[aria-label^="Replay event"]';
        const dialog = step.inspect === 'order' ? '[aria-label="Order lifecycle"]' : '[role="dialog"][aria-label^="Read-only replay"]';
        if (!document.querySelector(dialog)) document.querySelector<HTMLElement>(selector)?.click();
      }
      const target = locate(step.target);
      if (!target) { setRect(null); return; }
      for (let n: HTMLElement | null = target.parentElement; n; n = n.parentElement) {
        if (n instanceof HTMLDetailsElement && !n.open) { opened.add(n); n.open = true; }
      }
      if (target.tagName === 'SUMMARY' && target.parentElement instanceof HTMLDetailsElement && !target.parentElement.open) { opened.add(target.parentElement); target.parentElement.open = true; }
      if (!target.getClientRects().length) { setRect(null); return; }
      if (scrolled !== target) { target.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }); scrolled = target; }
      const r = target.getBoundingClientRect();
      const left = Math.max(6, r.left - 6), top = Math.max(6, r.top - 6);
      const next = { left, top, width: Math.max(0, Math.min(r.right + 6, window.innerWidth - 6) - left), height: Math.max(0, Math.min(r.bottom + 6, window.innerHeight - 6) - top) };
      setRect(old => old && Object.keys(next).every(k => old[k as keyof Rect] === next[k as keyof Rect]) ? old : next);
      setMissing(false); setDisabled(target.matches(':disabled') || !!target.querySelector(':disabled'));
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(measure); };
    window.dispatchEvent(new CustomEvent('qs-tour-marketplace', { detail: step.reveal || 'close' }));
    const observer = new MutationObserver(records => {
      if (records.some(r => !(r.target instanceof Element ? r.target : r.target.parentElement)?.closest('[data-tour-ui]'))) queue();
    });
    observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['open', 'disabled', 'aria-selected'] });
    window.addEventListener('resize', queue); window.addEventListener('scroll', queue, true);
    queue(); card.current?.focus({ preventScroll: true });
    const timeout = setTimeout(() => { if (!locate(step.target)) setMissing(true); }, 1800);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); clearTimeout(timeout); window.removeEventListener('resize', queue); window.removeEventListener('scroll', queue, true); opened.forEach(d => { if (d.isConnected) d.open = false; }); };
  }, [step]);

  const width = Math.min(400, viewport.width - 24), height = Math.min(card.current?.offsetHeight || 370, viewport.height - 24);
  let left = Math.max(12, viewport.width - width - 22), top = 90, side = 'none';
  if (rect) {
    if (rect.left + rect.width + width + 34 < viewport.width) { left = rect.left + rect.width + 18; top = rect.top; side = 'left'; }
    else if (rect.left > width + 34) { left = rect.left - width - 18; top = rect.top; side = 'right'; }
    else { left = Math.max(12, Math.min(rect.left, viewport.width - width - 12)); top = rect.top + rect.height + 18; side = 'top'; if (top + height > viewport.height - 12) { top = rect.top - height - 18; side = 'bottom'; } }
  }
  top = Math.max(12, Math.min(top, viewport.height - height - 12));
  const thisSection = tourChapters.find(c => c.view === current)?.id || 'navigation';
  const arrow = rect ? {
    x1: side === 'left' ? left : side === 'right' ? left + width : Math.min(left + width - 25, Math.max(left + 25, rect.left + rect.width / 2)),
    y1: side === 'left' || side === 'right' ? Math.min(top + height - 20, Math.max(top + 20, rect.top + rect.height / 2)) : side === 'top' ? top : top + height,
    x2: side === 'left' ? rect.left + rect.width + 3 : side === 'right' ? rect.left - 3 : rect.left + rect.width / 2,
    y2: side === 'left' || side === 'right' ? rect.top + rect.height / 2 : side === 'top' ? rect.top + rect.height + 3 : rect.top - 3,
  } : null;
  return <div data-tour-ui className="guided-tour">
    {rect && <div aria-hidden="true" className="tour-spotlight" style={rect} />}
    {arrow && <svg className="tour-connector" aria-hidden="true"><defs><marker id="tour-arrow-tip" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#45e0ae" /></marker></defs><line {...arrow} stroke="#45e0ae" strokeWidth="2" markerEnd="url(#tour-arrow-tip)" /></svg>}
    <section ref={card} tabIndex={-1} role="dialog" aria-modal="false" aria-label="Interactive UI tutorial" className={`tour-card ${!step ? 'tour-picker' : ''}`} style={step ? { left, top, width } : undefined}>
      <div className="tour-heading"><span><Crosshair size={16} /> INTERACTIVE WALKTHROUGH</span><button className="icon" aria-label="Close tutorial" onClick={close}><X size={18} /></button></div>
      {!step ? <>
        <h2>{complete ? 'Walkthrough complete' : 'Let’s walk through the actual app'}</h2>
        <p>Follow highlighted controls on every tab. Next moves the spotlight; Back revisits a step. You can interact with the page and close the tour anytime.</p>
        <p className="tour-safety">The tour opens tabs and explanation panels. Trades, launches, purchases and worker controls always need your own action.</p>
        <button className="primary" onClick={() => start('navigation', true)}>Guide me through everything</button>
        <button onClick={() => start(thisSection)}>Guide this tab</button>
        <label>Or start a section<select aria-label="Choose tutorial section" defaultValue="" onChange={e => { if (e.target.value) start(e.target.value); }}><option value="" disabled>Choose a tab or feature</option>{tourChapters.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
        <button onClick={download}>Download reference guide</button>
      </> : <>
        <label className="tour-section">Section<select aria-label="Jump to tutorial section" value={step.section} onChange={e => start(e.target.value, scope === 'all')}>{tourChapters.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
        <label className="tour-section">Step<select aria-label="Jump to tutorial step" value={index!} onChange={e => setIndex(Number(e.target.value))}>{tourSteps.map((s, i) => s.section === step.section && <option key={s.id} value={i}>{s.title}</option>)}</select></label>
        <div className="tour-progress"><span>{position + 1} / {available.length}</span><span>{chapter?.title.split(':')[0]}</span></div>
        <progress max={available.length} value={position + 1} aria-label="Tutorial progress" />
        <h2>{step.title}</h2>
        <div className="tour-copy" aria-live="polite">{step.body.map(p => <p key={p}>{p}</p>)}</div>
        {!rect && <p className="tour-availability" role="status">{missing ? 'This control is not shown in the current state. It may require recorded results, an open ticket, a running session or authentication. You can open it yourself, or continue.' : 'Finding the control on this tab…'}</p>}
        {rect && disabled && <p className="tour-availability">Some controls here are disabled for this account or state. The tour explains them without changing permissions.</p>}
        {step.view && step.view !== current && <button onClick={() => go(step.view!)}>Return to {step.view === 'browse' ? 'Markets' : step.view}</button>}
        <div className="tour-actions"><button disabled={position <= 0} onClick={() => move(-1)}><ArrowLeft size={15} />Back</button><button onClick={() => { setIndex(null); setRect(null); showAsk(false); }}>Sections</button><button className="primary" onClick={() => move(1)}>{position === available.length - 1 ? 'Finish' : 'Next'}<ArrowRight size={15} /></button></div>
        <small>Tip: use ← / → outside form fields, or Esc to close.</small>
      </>}
    </section>
  </div>;
}
