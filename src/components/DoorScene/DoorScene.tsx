import { useCallback, useEffect, useRef, useState } from "react";
import { usePLC } from "../../context/PLCContext";
import styles from "./DoorScene.module.css";

// ─── Geometry ─────────────────────────────────────────────────────────────────
const W = 560, H = 330;
const OPEN_X = 140, OPEN_Y = 55, OPEN_W = 276, OPEN_H = 210;
const PANELS = 5;
const PANEL_H = OPEN_H / PANELS;          // 42 px per panel
const DOOR_CLOSED_Y = OPEN_Y;             // door top = opening top when closed
const DOOR_OPEN_Y = OPEN_Y - OPEN_H - 4; // all panels above clip = fully open
const TOTAL_TRAVEL = DOOR_CLOSED_Y - DOOR_OPEN_Y;
const DOOR_STEP = 4;

function openPctOf(y: number) {
  return Math.max(0, Math.min(100, ((DOOR_CLOSED_Y - y) / TOTAL_TRAVEL) * 100));
}

// ─── Car SVG ──────────────────────────────────────────────────────────────────
function Car({ x, y }: { x: number; y: number }) {
  const spokes = [0, 60, 120, 180, 240, 300];
  return (
    <g transform={`translate(${x},${y})`}>
      <defs>
        <linearGradient id="cgBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9a9a9a" />
          <stop offset="45%" stopColor="#767676" />
          <stop offset="100%" stopColor="#484848" />
        </linearGradient>
        <linearGradient id="cgRoof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#686868" />
          <stop offset="100%" stopColor="#4e4e4e" />
        </linearGradient>
        <linearGradient id="cgWin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4a6a8a" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#1a2a3a" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id="cgWheel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#505050" />
          <stop offset="100%" stopColor="#202020" />
        </linearGradient>
        <radialGradient id="cgRim" cx="40%" cy="35%">
          <stop offset="0%" stopColor="#8a8a8a" />
          <stop offset="100%" stopColor="#303030" />
        </radialGradient>
        <linearGradient id="cgHL" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#e0d080" stopOpacity="0.7" />
        </linearGradient>
      </defs>

      {/* floor shadow */}
      <ellipse cx="118" cy="91" rx="114" ry="6" fill="#000" opacity="0.35" />

      {/* body */}
      <rect x="12" y="52" width="210" height="36" rx="5" fill="url(#cgBody)" />

      {/* roof cabin */}
      <path d="M50 52 Q55 23 79 19 L167 19 Q187 19 193 34 L202 52Z" fill="url(#cgRoof)" />

      {/* windshield */}
      <path d="M79 20 L77 50 L131 50 L131 21Z" fill="url(#cgWin)" stroke="#1a2a3a" strokeWidth="1" />
      {/* rear window */}
      <path d="M135 21 L135 50 L191 50 L188 36 L170 21Z" fill="url(#cgWin)" stroke="#1a2a3a" strokeWidth="1" />

      {/* pillars */}
      <line x1="79" y1="20" x2="79" y2="51" stroke="#3a3a3a" strokeWidth="3" />
      <line x1="131" y1="20" x2="131" y2="51" stroke="#282828" strokeWidth="4" />
      <line x1="170" y1="21" x2="191" y2="50" stroke="#3a3a3a" strokeWidth="3" />

      {/* door seams */}
      <line x1="101" y1="52" x2="99" y2="86" stroke="#181818" strokeWidth="1.5" />
      <line x1="153" y1="52" x2="153" y2="86" stroke="#181818" strokeWidth="1.5" />

      {/* handles */}
      <rect x="87" y="66" width="15" height="5" rx="2.5" fill="#555" />
      <rect x="140" y="66" width="15" height="5" rx="2.5" fill="#555" />

      {/* headlight */}
      <path d="M12 57 L12 72 Q17 76 22 72 L22 59 Q19 54 12 57Z" fill="url(#cgHL)" />
      <line x1="22" y1="58" x2="22" y2="72" stroke="#ccc" strokeWidth="0.5" />

      {/* tail light */}
      <rect x="218" y="58" width="5" height="14" rx="1" fill="#7a1818" />
      <rect x="218" y="62" width="5" height="7" rx="1" fill="#c03030" opacity="0.8" />

      {/* bumpers */}
      <path d="M9 72 Q7 81 11 87 L22 87 L22 72Z" fill="#363636" />
      <path d="M214 72 L214 87 L224 87 Q227 81 225 72Z" fill="#363636" />

      {/* highlight stripe on body */}
      <path d="M28 55 Q120 47 202 55" stroke="#c0c0c0" strokeWidth="1" fill="none" opacity="0.25" />

      {/* front wheel */}
      <circle cx="52" cy="87" r="18" fill="url(#cgWheel)" />
      <circle cx="52" cy="87" r="13" fill="url(#cgRim)" />
      <circle cx="52" cy="87" r="5" fill="#1a1a1a" />
      {spokes.map(a => { const r = a * Math.PI / 180; return <line key={a} x1={52 + 6 * Math.cos(r)} y1={87 + 6 * Math.sin(r)} x2={52 + 12 * Math.cos(r)} y2={87 + 12 * Math.sin(r)} stroke="#606060" strokeWidth="2.5" strokeLinecap="round" />; })}
      <circle cx="52" cy="87" r="3" fill="#686868" />

      {/* rear wheel */}
      <circle cx="180" cy="87" r="18" fill="url(#cgWheel)" />
      <circle cx="180" cy="87" r="13" fill="url(#cgRim)" />
      <circle cx="180" cy="87" r="5" fill="#1a1a1a" />
      {spokes.map(a => { const r = a * Math.PI / 180; return <line key={a} x1={180 + 6 * Math.cos(r)} y1={87 + 6 * Math.sin(r)} x2={180 + 12 * Math.cos(r)} y2={87 + 12 * Math.sin(r)} stroke="#606060" strokeWidth="2.5" strokeLinecap="round" />; })}
      <circle cx="180" cy="87" r="3" fill="#686868" />
    </g>
  );
}

// ─── Door panels ─────────────────────────────────────────────────────────────
function Door({ doorY }: { doorY: number }) {
  return (
    <g clipPath="url(#doorClip)">
      {Array.from({ length: PANELS }, (_, i) => {
        const py = doorY + i * PANEL_H;
        const fill = i % 2 === 0 ? "#303030" : "#2a2a2a";
        return (
          <g key={i}>
            <rect x={OPEN_X + 4} y={py} width={OPEN_W - 8} height={PANEL_H - 1} fill={fill} />
            <line x1={OPEN_X + 4} y1={py + PANEL_H - 1} x2={OPEN_X + OPEN_W - 4} y2={py + PANEL_H - 1} stroke="#1a1a1a" strokeWidth="1" />
            {[36, 96, 156, 216].map(dx => (
              <line key={dx} x1={OPEN_X + 4 + dx} y1={py} x2={OPEN_X + 4 + dx} y2={py + PANEL_H - 1}
                stroke="#1a1a1a" strokeWidth="0.8" opacity="0.5" />
            ))}
          </g>
        );
      })}
      {/* handle on middle panel */}
      <rect x={OPEN_X + OPEN_W / 2 - 18} y={doorY + PANEL_H * 2 + PANEL_H / 2 - 4}
        width={36} height={8} rx={4} fill="#888" />
    </g>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function DoorScene() {
  const { state, dispatch } = usePLC();
  const stateRef = useRef(state);
  stateRef.current = state;

  const [doorY, setDoorY] = useState(DOOR_CLOSED_Y);
  const doorYRef = useRef(DOOR_CLOSED_Y);
  const animRef = useRef<number>(0);

  const { inputs, outputs, timers, counters } = state;
  const q00 = outputs["Q0.0"] ?? false; // Motor UP
  const q01 = outputs["Q0.1"] ?? false; // Motor DOWN
  const q02 = outputs["Q0.2"] ?? false; // Lamp AJAR
  const q03 = outputs["Q0.3"] ?? false; // Lamp OPEN
  const q04 = outputs["Q0.4"] ?? false; // Lamp SHUT

  // Indicadores de estado
  const parar = !(inputs["I0.2"] ?? true);           // PARAR pressionado (N.F. = false)
  const t1 = timers?.["T1"];                          // Timer T1 (ex2: delay fechar)
  const t2 = timers?.["T2"];                          // Timer T2 (ex2: TOF ajar)
  const c1 = counters?.["C1"];                        // Contador C1 (ex3: aberturas)
  const c2 = counters?.["C2"];                        // Contador C2 (ex3: fechamentos)
  const t1Pct = t1 && t1.preset > 0 ? Math.min(100, (t1.accumulated / t1.preset) * 100) : 0;
  const c1Blocked = c1 ? c1.done : false;             // C1 atingiu limite
  const c2Alert = c2 ? c2.done : false;               // C2 zerou (manutenção)
  const alertActive = parar || c1Blocked || c2Alert;  // qualquer alerta ativo
  const [alertBlink, setAlertBlink] = useState(false);
  // Reset blink ao trocar de programa
  useEffect(() => { setAlertBlink(false); }, [state.programText]);
  useEffect(() => {
    if (!alertActive) { setAlertBlink(false); return; }
    const id = setInterval(() => setAlertBlink(v => !v), 400);
    return () => clearInterval(id);
  }, [alertActive]);

  // Animation loop
  useEffect(() => {
    let last = 0;
    const INTERVAL = 1000 / 60;
    const frame = (ts: number) => {
      if (ts - last >= INTERVAL) {
        last = ts;
        const cur = stateRef.current;
        const opening = cur.outputs["Q0.0"] ?? false;
        const closing = cur.outputs["Q0.1"] ?? false;
        // Compute next position outside setDoorY to avoid dispatch-in-setter
        const prev = doorYRef.current;
        let next = prev;
        if (opening) next = Math.max(DOOR_OPEN_Y, prev - DOOR_STEP);
        else if (closing) next = Math.min(DOOR_CLOSED_Y, prev + DOOR_STEP);
        if (next !== prev) {
          doorYRef.current = next;
          setDoorY(next);
          const pct = openPctOf(next);
          dispatch({
            type: "SET_INPUTS_BATCH",
            values: { "I0.3": pct >= 99.5, "I0.4": pct <= 0.5 }
          });
        }
      }
      animRef.current = requestAnimationFrame(frame);
    };
    animRef.current = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(animRef.current);
  }, [dispatch]);

  const setInput = useCallback((addr: string, val: boolean) => {
    dispatch({ type: "SET_INPUT", address: addr, value: val });
  }, [dispatch]);

  const toggleInput = useCallback((addr: string) => {
    dispatch({ type: "TOGGLE_INPUT", address: addr });
  }, [dispatch]);

  const openPct = Math.round(openPctOf(doorY));

  const statusColor = q00 ? "#5a9a5a" : q01 ? "#c8a030" : "#3a3a3a";
  const statusText = q00 ? "ABRINDO" : q01 ? "FECHANDO"
    : openPct >= 99 ? "ABERTO" : openPct <= 1 ? "FECHADO" : "PARADO";

  const FLOOR_Y = OPEN_Y + OPEN_H;
  const CAR_Y = FLOOR_Y - 104;

  // I/O definitions
  const inputDefs = [
    { addr: "I0.0", label: "ABRIR",   type: "N.A.", momentary: true },
    { addr: "I0.1", label: "FECHAR",  type: "N.A.", momentary: true },
    { addr: "I0.2", label: "PARAR",   type: "N.F.", momentary: false },
    { addr: "I0.3", label: "LS1-ABERTO", type: "Auto", momentary: false, auto: true },
    { addr: "I0.4", label: "LS2-FECHADO", type: "Auto", momentary: false, auto: true },
  ];

  const outputDefs = [
    { addr: "Q0.0", label: "Motor UP (Abrindo)",   val: q00, clr: "#5a9a5a" },
    { addr: "Q0.1", label: "Motor DOWN (Fechando)", val: q01, clr: "#c8a030" },
    { addr: "Q0.2", label: "Lamp AJAR (Entreaberto)", val: q02, clr: "#4a7ab8" },
    { addr: "Q0.3", label: "Lamp OPEN (Aberto)",    val: q03, clr: "#5a9a5a" },
    { addr: "Q0.4", label: "Lamp SHUT (Fechado)",   val: q04, clr: "#c8a030" },
  ];

  // SVG buttons (only interactive inputs, not auto)
  const svgBtns = [
    { addr: "I0.0", label: "ABRIR",  x: 22,  momentary: true },
    { addr: "I0.1", label: "FECHAR", x: 88,  momentary: true },
    { addr: "I0.2", label: "PARAR",  x: 154, momentary: false, nf: true },
  ];

  return (
    <div className={styles.scene}>
      <div className={styles.header}>
        <span className={styles.title}>PORTÃO DE GARAGEM — Simulação de Processo</span>
        <span className={styles.statusBadge} style={{ background: statusColor }}>{statusText}</span>
        <span className={styles.openPct}>{openPct}%</span>
      </div>

      <div className={styles.mainLayout}>
        {/* SVG scene */}
        <div className={styles.svgWrapper}>
          <svg className={styles.svg} viewBox={`0 0 ${W} ${H}`} xmlns="http://www.w3.org/2000/svg">
            <defs>
              <clipPath id="doorClip">
                <rect x={OPEN_X} y={OPEN_Y} width={OPEN_W} height={OPEN_H} />
              </clipPath>
              <linearGradient id="wallG" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#1a1a1a" />
                <stop offset="100%" stopColor="#202020" />
              </linearGradient>
            </defs>

            {/* Background */}
            <rect x="0" y="0" width={W} height={H} fill="#0e0e0e" />
            <rect x="0" y={FLOOR_Y} width={W} height={H - FLOOR_Y} fill="#131313" />
            <line x1="0" y1={FLOOR_Y} x2={W} y2={FLOOR_Y} stroke="#1e1e1e" strokeWidth="1" />

            {/* Walls */}
            <rect x="0" y="0" width={OPEN_X} height={FLOOR_Y} fill="url(#wallG)" />
            <rect x={OPEN_X + OPEN_W} y="0" width={W - OPEN_X - OPEN_W} height={FLOOR_Y} fill="url(#wallG)" />
            <rect x={OPEN_X} y="0" width={OPEN_W} height={OPEN_Y} fill="#181818" />
            {/* Brick lines */}
            {[60, 90, 120, 150, 180, 210, 240].map(ly => (
              <g key={ly}>
                <line x1="0" y1={ly} x2={OPEN_X} y2={ly} stroke="#1a1a1a" strokeWidth="0.7" />
                <line x1={OPEN_X + OPEN_W} y1={ly} x2={W} y2={ly} stroke="#1a1a1a" strokeWidth="0.7" />
              </g>
            ))}

            {/* Door frame */}
            <rect x={OPEN_X - 6} y={OPEN_Y - 6} width={OPEN_W + 12} height={OPEN_H + 6}
              fill="none" stroke="#181818" strokeWidth="12" />
            <rect x={OPEN_X - 6} y={OPEN_Y - 6} width={OPEN_W + 12} height={OPEN_H + 6}
              fill="none" stroke="#2a2a2a" strokeWidth="2" />

            {/* Interior */}
            <rect x={OPEN_X} y={OPEN_Y} width={OPEN_W} height={OPEN_H} fill="#0a0a0a" />
            {/* Ceiling rail track */}
            <rect x={OPEN_X + 10} y={OPEN_Y + 2} width={OPEN_W - 20} height={5} fill="#222" rx="2" />

            {/* AJAR lamp glow inside garage */}
            {q02 && (
              <ellipse cx={OPEN_X + OPEN_W / 2} cy={OPEN_Y + 30} rx={55} ry={22}
                fill="#4a7ab8" opacity="0.07" />
            )}

            {/* Alert glow when PARAR or counter alarm */}
            {alertActive && alertBlink && (
              <rect x={OPEN_X - 6} y={OPEN_Y - 6} width={OPEN_W + 12} height={OPEN_H + 6}
                fill="none" stroke="#c04040" strokeWidth="3" opacity="0.4" />
            )}

            {/* Car */}
            <Car x={OPEN_X + 10} y={CAR_Y} />

            {/* Door */}
            <Door doorY={doorY} />

            {/* ── ALERT BEACON left wall ── */}
            <circle cx={OPEN_X - 22} cy={80} r={10} fill={alertActive && alertBlink ? "#3a0808" : "#1a0808"} />
            <circle cx={OPEN_X - 22} cy={80} r={6} fill={alertActive && alertBlink ? "#e04040" : "#2a1010"} />
            {alertActive && alertBlink && <circle cx={OPEN_X - 22} cy={80} r={15} fill="#c04040" opacity="0.2" />}
            <text x={OPEN_X - 22} y={96} textAnchor="middle" fontSize="5.5" fill="#3a1818" fontFamily="monospace">ALERT</text>

            {/* Alert label above beacon */}
            {parar && (
              <text x={OPEN_X - 22} y={67} textAnchor="middle" fontSize="5" fill="#c04040" fontFamily="monospace" fontWeight="bold">PARADO</text>
            )}
            {c1Blocked && !parar && (
              <text x={OPEN_X - 22} y={67} textAnchor="middle" fontSize="4.5" fill="#c04040" fontFamily="monospace" fontWeight="bold">BLOQ.</text>
            )}
            {c2Alert && !parar && !c1Blocked && (
              <text x={OPEN_X - 22} y={67} textAnchor="middle" fontSize="4" fill="#c8a030" fontFamily="monospace" fontWeight="bold">MANUT.</text>
            )}

            {/* ── TIMER T1 progress bar (when accumulating) ── */}
            {t1 && t1.accumulated > 0 && !t1.done && (
              <g>
                <rect x={OPEN_X} y={OPEN_Y + OPEN_H + 4} width={OPEN_W} height={8} rx="2" fill="#111" />
                <rect x={OPEN_X} y={OPEN_Y + OPEN_H + 4} width={OPEN_W * t1Pct / 100} height={8} rx="2" fill="#c8a030" opacity="0.8" />
                <text x={OPEN_X + OPEN_W / 2} y={OPEN_Y + OPEN_H + 11} textAnchor="middle" fontSize="5.5" fill="#888" fontFamily="monospace">
                  {`T1 aguarde... ${Math.round(t1Pct)}%`}
                </text>
              </g>
            )}

            {/* ── COUNTER badges C1 / C2 ── */}
            {c1 && c1.accumulated > 0 && (
              <g>
                <rect x={OPEN_X + 8} y={OPEN_Y + 8} width={50} height={14} rx="3"
                  fill={c1Blocked ? "#2a0808" : "#0a1a0a"}
                  stroke={c1Blocked ? "#c04040" : "#1e3a1e"} strokeWidth="0.8" />
                <text x={OPEN_X + 33} y={OPEN_Y + 18} textAnchor="middle" fontSize="7"
                  fill={c1Blocked ? "#c04040" : "#5a9a5a"} fontFamily="monospace" fontWeight="bold">
                  {`C1: ${c1.accumulated}/${c1.preset}`}
                </text>
              </g>
            )}
            {c2 && (c2.preset - c2.accumulated) < c2.preset && (
              <g>
                <rect x={OPEN_X + 8} y={OPEN_Y + 26} width={50} height={14} rx="3"
                  fill={c2Alert ? "#2a1a00" : "#0a0a1a"}
                  stroke={c2Alert ? "#c8a030" : "#1e1e3a"} strokeWidth="0.8" />
                <text x={OPEN_X + 33} y={OPEN_Y + 36} textAnchor="middle" fontSize="7"
                  fill={c2Alert ? "#c8a030" : "#4a7ab8"} fontFamily="monospace" fontWeight="bold">
                  {`C2: ${c2.preset - c2.accumulated}/${c2.preset}`}
                </text>
              </g>
            )}

            {/* Status lamps on wall (right side) */}
            {/* OPEN lamp */}
            <circle cx={OPEN_X + OPEN_W + 25} cy={72} r={8} fill={q03 ? "#1a4a1a" : "#0e0e0e"} />
            <circle cx={OPEN_X + OPEN_W + 25} cy={72} r={5} fill={q03 ? "#5a9a5a" : "#1a1a1a"} />
            {q03 && <circle cx={OPEN_X + OPEN_W + 25} cy={72} r={11} fill="#5a9a5a" opacity="0.15" />}
            <text x={OPEN_X + OPEN_W + 25} y={87} textAnchor="middle" fontSize="6" fill="#444" fontFamily="monospace">OPEN</text>

            {/* AJAR lamp */}
            <circle cx={OPEN_X + OPEN_W + 25} cy={108} r={8} fill={q02 ? "#1a2a4a" : "#0e0e0e"} />
            <circle cx={OPEN_X + OPEN_W + 25} cy={108} r={5} fill={q02 ? "#4a7ab8" : "#1a1a1a"} />
            {q02 && <circle cx={OPEN_X + OPEN_W + 25} cy={108} r={11} fill="#4a7ab8" opacity="0.15" />}
            <text x={OPEN_X + OPEN_W + 25} y={123} textAnchor="middle" fontSize="6" fill="#444" fontFamily="monospace">AJAR</text>

            {/* SHUT lamp */}
            <circle cx={OPEN_X + OPEN_W + 25} cy={144} r={8} fill={q04 ? "#3a2a0a" : "#0e0e0e"} />
            <circle cx={OPEN_X + OPEN_W + 25} cy={144} r={5} fill={q04 ? "#c8a030" : "#1a1a1a"} />
            {q04 && <circle cx={OPEN_X + OPEN_W + 25} cy={144} r={11} fill="#c8a030" opacity="0.15" />}
            <text x={OPEN_X + OPEN_W + 25} y={159} textAnchor="middle" fontSize="6" fill="#444" fontFamily="monospace">SHUT</text>

            {/* Interactive buttons row */}
            {svgBtns.map(btn => {
              const active = inputs[btn.addr] ?? false;
              // For N.F. PARAR: active(TRUE)=green=normal, false=red=stopped
              const isNF = (btn as { nf?: boolean }).nf;
              const bg = isNF
                ? (active ? "#0e200e" : "#200e0e")
                : (active ? "#1a2a1a" : "#111");
              const stroke = isNF
                ? (active ? "#1e4a1e" : "#4a1e1e")
                : (active ? "#2a4a2a" : "#222");
              const txtColor = isNF
                ? (active ? "#5a9a5a" : "#c04040")
                : (active ? "#7ab87a" : "#444");

              if (btn.momentary) {
                return (
                  <g key={btn.addr} style={{ cursor: "pointer" }}
                    onMouseDown={() => setInput(btn.addr, true)}
                    onMouseUp={() => setInput(btn.addr, false)}
                    onMouseLeave={() => setInput(btn.addr, false)}>
                    <rect x={btn.x} y={H - 48} width={60} height={28} rx="4"
                      fill={bg} stroke={stroke} strokeWidth="1" />
                    <text x={btn.x + 30} y={H - 37} textAnchor="middle" fontSize="7" fill={txtColor} fontFamily="monospace" fontWeight="bold">{btn.addr}</text>
                    <text x={btn.x + 30} y={H - 27} textAnchor="middle" fontSize="6.5" fill={txtColor} fontFamily="sans-serif">{btn.label}</text>
                  </g>
                );
              } else {
                return (
                  <g key={btn.addr} style={{ cursor: "pointer" }}
                    onClick={() => toggleInput(btn.addr)}>
                    <rect x={btn.x} y={H - 48} width={60} height={28} rx="4"
                      fill={bg} stroke={stroke} strokeWidth="1" />
                    <text x={btn.x + 30} y={H - 37} textAnchor="middle" fontSize="7" fill={txtColor} fontFamily="monospace" fontWeight="bold">{btn.addr}</text>
                    <text x={btn.x + 30} y={H - 27} textAnchor="middle" fontSize="6.5" fill={txtColor} fontFamily="sans-serif">{btn.label}</text>
                  </g>
                );
              }
            })}

            {/* Status bar */}
            <rect x="0" y={H - 16} width={W} height={16} fill="#080808" />
            <text x="6" y={H - 5} fontSize="7" fill="#2a2a2a" fontFamily="monospace">
              {`Q0.0=${q00?1:0}  Q0.1=${q01?1:0}  Q0.2-AJAR=${q02?1:0}  Q0.3-OPEN=${q03?1:0}  Q0.4-SHUT=${q04?1:0}  ABERTURA=${openPct}%`}
            </text>
          </svg>
        </div>

        {/* Legend + buttons */}
        <div className={styles.legend}>
          <div className={styles.legendSection}>
            <div className={styles.legendHeader}>Entradas</div>
            {inputDefs.map(r => {
              const val = inputs[r.addr] ?? false;
              const isNF = r.type === "N.F.";
              const ledColor = isNF
                ? (val ? "#5a9a5a" : "#c04040")
                : (val ? "#5a9a5a" : "#1e1e1e");
              return (
                <div key={r.addr} className={styles.legendRow}>
                  <div className={styles.ledSmall}
                    style={{ background: ledColor, boxShadow: val ? `0 0 4px ${ledColor}` : "none" }} />
                  <span className={styles.legendAddr}>{r.addr}</span>
                  <span className={styles.legendLabel}>{r.label}</span>
                  <span className={styles.legendType}>{r.type}</span>
                  {!r.auto && (
                    r.momentary ? (
                      <button className={styles.legendBtn}
                        onMouseDown={() => setInput(r.addr, true)}
                        onMouseUp={() => setInput(r.addr, false)}
                        onMouseLeave={() => setInput(r.addr, false)}>
                        ▶
                      </button>
                    ) : (
                      <button
                        className={styles.legendBtn}
                        style={isNF
                          ? { background: val ? "#0e200e" : "#200e0e", color: val ? "#5a9a5a" : "#c04040", borderColor: val ? "#1e4a1e" : "#4a1e1e" }
                          : { background: val ? "#0e200e" : "#111" }
                        }
                        onClick={() => toggleInput(r.addr)}>
                        {val ? "ON" : "OFF"}
                      </button>
                    )
                  )}
                  {r.auto && (
                    <span className={styles.legendValue} style={{ color: val ? "#5a9a5a" : "#252525" }}>{val ? "1" : "0"}</span>
                  )}
                </div>
              );
            })}
          </div>

          <div className={styles.legendSection}>
            <div className={styles.legendHeader}>Saídas</div>
            {outputDefs.map(r => (
              <div key={r.addr} className={styles.legendRow}>
                <div className={styles.ledSmall}
                  style={{ background: r.val ? r.clr : "#1e1e1e", boxShadow: r.val ? `0 0 4px ${r.clr}` : "none" }} />
                <span className={styles.legendAddr}>{r.addr}</span>
                <span className={styles.legendLabel}>{r.label}</span>
                <span className={styles.legendValue} style={{ color: r.val ? r.clr : "#252525" }}>{r.val ? "1" : "0"}</span>
              </div>
            ))}
          </div>

          {/* Indicadores dinâmicos */}
          {(t1 || t2 || c1 || c2) && (
            <div className={styles.legendSection}>
              <div className={styles.legendHeader}>Indicadores</div>
              {t1 && t1.preset > 0 && (
                <div className={styles.legendRow}>
                  <div className={styles.ledSmall} style={{ background: t1.done ? "#5a9a5a" : t1.accumulated > 0 ? "#c8a030" : "#1e1e1e" }} />
                  <span className={styles.legendAddr}>T1</span>
                  <span className={styles.legendLabel}>{t1.done ? "Completo" : t1.accumulated > 0 ? "Contando" : "Aguard."}</span>
                  <span className={styles.legendValue} style={{ color: "#888" }}>
                    {`${Math.round(t1.accumulated/100)}/${Math.round(t1.preset/100)}s`}
                  </span>
                </div>
              )}
              {t2 && t2.preset > 0 && (
                <div className={styles.legendRow}>
                  <div className={styles.ledSmall} style={{ background: t2.done ? "#4a7ab8" : "#1e1e1e" }} />
                  <span className={styles.legendAddr}>T2</span>
                  <span className={styles.legendLabel}>{t2.done ? "Ativo (TOF)" : "Inativo"}</span>
                  <span className={styles.legendValue} style={{ color: "#888" }}>
                    {`${Math.round(t2.accumulated/100)}s`}
                  </span>
                </div>
              )}
              {c1 && (
                <div className={styles.legendRow}>
                  <div className={styles.ledSmall} style={{ background: c1Blocked ? "#c04040" : "#1e1e1e", boxShadow: c1Blocked ? "0 0 4px #c04040" : "none" }} />
                  <span className={styles.legendAddr}>C1</span>
                  <span className={styles.legendLabel}>{c1Blocked ? "BLOQUEADO" : "Aberturas"}</span>
                  <span className={styles.legendValue} style={{ color: c1Blocked ? "#c04040" : "#888" }}>
                    {`${c1.accumulated}/${c1.preset}`}
                  </span>
                </div>
              )}
              {c2 && (
                <div className={styles.legendRow}>
                  <div className={styles.ledSmall} style={{ background: c2Alert ? "#c8a030" : "#1e1e1e", boxShadow: c2Alert ? "0 0 4px #c8a030" : "none" }} />
                  <span className={styles.legendAddr}>C2</span>
                  <span className={styles.legendLabel}>{c2Alert ? "MANUTENÇÃO" : "Fechamentos"}</span>
                  <span className={styles.legendValue} style={{ color: c2Alert ? "#c8a030" : "#888" }}>
                    {`${c2.preset - c2.accumulated}/${c2.preset}`}
                  </span>
                </div>
              )}
            </div>
          )}

          <div className={styles.hint}>
            <strong>ABRIR / FECHAR</strong> — pressione e solte<br />
            <strong>PARAR (N.F.)</strong> — clique para parar/liberar<br />
            <strong>LS1 / LS2</strong> — automático (fim de curso)
          </div>
        </div>
      </div>
    </div>
  );
}
