import { useMemo } from 'react';
import { usePLC } from '../../context/PLCContext';
import styles from './ProgramMonitor.module.css';

// ─── Labels conhecidos para este projeto ──────────────────────────────────────
const IO_LABELS: Record<string, string> = {
  'I0.0': 'ABRIR N.A.',
  'I0.1': 'FECHAR N.A.',
  'I0.2': 'PARAR N.F.',
  'I0.3': 'LS1 – Aberto (auto)',
  'I0.4': 'LS2 – Fechado (auto)',
  'Q0.0': 'Motor UP (Abrir)',
  'Q0.1': 'Motor DOWN (Fechar)',
  'Q0.2': 'Lamp AJAR',
  'Q0.3': 'Lamp OPEN',
  'Q0.4': 'Lamp SHUT',
};

// ─── Parser: extrai endereços usados no código IL ─────────────────────────────
interface ParsedProgram {
  inputs:   string[];
  outputs:  string[];
  memory:   string[];
  timers:   Array<{ id: string; type: 'TON' | 'TOF' | 'TON/TOF'; preset: number }>;
  counters: Array<{ id: string; type: 'CTU' | 'CTD' | 'CTU/CTD'; preset: number }>;
}

function parseProgram(text: string): ParsedProgram {
  const lines = text.split('\n').map(l => l.replace(/\/\/.*$/, '').trim()).filter(Boolean);

  const inputs   = new Set<string>();
  const outputs  = new Set<string>();
  const memory   = new Set<string>();
  const timerMap = new Map<string, { type: string; preset: number }>();
  const ctrMap   = new Map<string, { type: string; preset: number }>();

  for (const line of lines) {
    const parts = line.split(/[\s,]+/);
    const instr = parts[0]?.toUpperCase();
    const arg   = parts[1]?.toUpperCase();

    if (!instr || !arg) continue;

    const readsAddr = ['LD','LDN','AND','ANDN','OR','ORN','NOT','ST','STN','OUT','SET','RESET','RST','S','R'];
    if (readsAddr.includes(instr)) {
      if (/^I\d+\.\d+$/.test(arg))      inputs.add(arg);
      else if (/^Q\d+\.\d+$/.test(arg)) outputs.add(arg);
      else if (/^M\d+$/.test(arg))      memory.add(arg);
    }

    if ((instr === 'TON' || instr === 'TOF') && /^T\d+$/.test(arg)) {
      const preset = parseInt(parts[2] ?? '0', 10) * 100;
      const existing = timerMap.get(arg);
      timerMap.set(arg, {
        type: existing ? (existing.type !== instr ? 'TON/TOF' : instr) : instr,
        preset: preset || existing?.preset || 0,
      });
    }

    if ((instr === 'CTU' || instr === 'CTD') && /^C\d+$/.test(arg)) {
      const preset = parseInt(parts[2] ?? '0', 10);
      const existing = ctrMap.get(arg);
      ctrMap.set(arg, {
        type: existing ? (existing.type !== instr ? 'CTU/CTD' : instr) : instr,
        preset: preset || existing?.preset || 0,
      });
    }
  }

  const sortAddr = (a: string, b: string) => {
    const numA = parseFloat(a.replace(/[^\d.]/g, ''));
    const numB = parseFloat(b.replace(/[^\d.]/g, ''));
    return numA - numB;
  };
  const sortId = (a: string, b: string) => parseInt(a.slice(1)) - parseInt(b.slice(1));

  return {
    inputs:   [...inputs].sort(sortAddr),
    outputs:  [...outputs].sort(sortAddr),
    memory:   [...memory].sort(sortId),
    timers:   [...timerMap.entries()].sort((a,b) => sortId(a[0],b[0])).map(([id, v]) => ({
      id, type: v.type as 'TON' | 'TOF' | 'TON/TOF', preset: v.preset,
    })),
    counters: [...ctrMap.entries()].sort((a,b) => sortId(a[0],b[0])).map(([id, v]) => ({
      id, type: v.type as 'CTU' | 'CTD' | 'CTU/CTD', preset: v.preset,
    })),
  };
}

// ─── Component ────────────────────────────────────────────────────────────────
export function ProgramMonitor() {
  const { state } = usePLC();

  const prog = useMemo(() => parseProgram(state.programText), [state.programText]);
  const hasAnything = prog.inputs.length || prog.outputs.length || prog.memory.length
                    || prog.timers.length || prog.counters.length;

  const boolDot = (v: boolean) => (
    <span className={v ? styles.dotOn : styles.dotOff} />
  );

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <span className={styles.headerTitle}>● MONITOR</span>
        <div className={styles.modeRow}>
          <span className={`${styles.modeBadge} ${
            state.mode === 'RUN'  ? styles.modeRun  :
            state.mode === 'STOP' ? styles.modeStop : styles.modeProg
          }`}>{state.mode}</span>
          <span className={styles.cycleTip}>scan 100 ms</span>
        </div>
      </div>

      <div className={styles.body}>
        {!hasAnything && (
          <div className={styles.emptyMsg}>Nenhuma variável no programa.</div>
        )}

        {prog.inputs.length > 0 && (
          <div className={styles.section}>
            <div className={styles.sectionLabel}>Entradas</div>
            {prog.inputs.map(addr => {
              const val = state.inputs[addr] ?? false;
              return (
                <div key={addr} className={styles.row}>
                  {boolDot(val)}
                  <span className={styles.addr}>{addr}</span>
                  <span className={styles.lbl}>{IO_LABELS[addr] ?? addr}</span>
                  <span className={val ? styles.valOn : styles.valOff}>{val ? '1' : '0'}</span>
                </div>
              );
            })}
          </div>
        )}

        {prog.outputs.length > 0 && (
          <div className={styles.section}>
            <div className={styles.sectionLabel}>Saídas</div>
            {prog.outputs.map(addr => {
              const val = state.outputs[addr] ?? false;
              return (
                <div key={addr} className={styles.row}>
                  {boolDot(val)}
                  <span className={styles.addr}>{addr}</span>
                  <span className={styles.lbl}>{IO_LABELS[addr] ?? addr}</span>
                  <span className={val ? styles.valOn : styles.valOff}>{val ? '1' : '0'}</span>
                </div>
              );
            })}
          </div>
        )}

        {prog.memory.length > 0 && (
          <div className={styles.section}>
            <div className={styles.sectionLabel}>Bits de Memória</div>
            {prog.memory.map(addr => {
              const val = state.memory[addr] ?? false;
              return (
                <div key={addr} className={styles.row}>
                  {boolDot(val)}
                  <span className={styles.addr}>{addr}</span>
                  <span className={styles.lbl}>Memória interna</span>
                  <span className={val ? styles.valOn : styles.valOff}>{val ? '1' : '0'}</span>
                </div>
              );
            })}
          </div>
        )}

        {prog.timers.length > 0 && (
          <div className={styles.section}>
            <div className={styles.sectionLabel}>Timers</div>
            {prog.timers.map(({ id, type, preset }) => {
              const t   = state.timers[id];
              const acc = t?.accumulated ?? 0;
              const pre = t?.preset ?? preset;
              const done = t?.done ?? false;
              const pct = pre > 0 ? Math.min(100, Math.round((acc / pre) * 100)) : 0;
              return (
                <div key={id} className={`${styles.row} ${styles.rowWide}`}>
                  {boolDot(done)}
                  <span className={styles.addr}>{id}</span>
                  <span className={styles.lbl}>{type} · {(pre / 1000).toFixed(1)}s</span>
                  <div className={styles.timerRight}>
                    <div className={styles.barTrack}>
                      <div className={styles.barFill}
                        style={{ width: `${pct}%`, background: done ? '#5a9a5a' : '#c8a030' }} />
                    </div>
                    <span className={styles.timerVal}>{(acc / 1000).toFixed(1)}s</span>
                    <span className={done ? styles.valOn : styles.valOff}>
                      {done ? 'DONE' : `${pct}%`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {prog.counters.length > 0 && (
          <div className={styles.section}>
            <div className={styles.sectionLabel}>Contadores</div>
            {prog.counters.map(({ id, type, preset }) => {
              const c    = state.counters[id];
              const acc  = c?.accumulated ?? 0;
              const pre  = c?.preset ?? preset;
              const done = c?.done ?? false;
              const isCTD = type === 'CTD';
              const pct  = pre > 0 ? Math.min(100, Math.round((acc / pre) * 100)) : 0;
              const displayed = isCTD ? pre - acc : acc;
              return (
                <div key={id} className={`${styles.row} ${styles.rowWide}`}>
                  {boolDot(done)}
                  <span className={styles.addr}>{id}</span>
                  <span className={styles.lbl}>{type} · preset {pre}</span>
                  <div className={styles.timerRight}>
                    <div className={styles.barTrack}>
                      <div className={styles.barFill}
                        style={{ width: `${pct}%`, background: done ? '#c04040' : '#4a7ab8' }} />
                    </div>
                    <span className={styles.timerVal}>
                      {isCTD ? `${displayed} restam` : `${displayed} / ${pre}`}
                    </span>
                    <span className={done ? styles.valAlert : styles.valOff}>
                      {done ? (isCTD ? 'MANUT' : 'BLOQ') : 'ok'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
